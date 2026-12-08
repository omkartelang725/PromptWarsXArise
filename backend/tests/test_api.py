import unittest

from app import create_app
from extensions import db


class MarketMateAPITestCase(unittest.TestCase):
    def setUp(self):
        self.app = create_app(
            {
                "TESTING": True,
                "SQLALCHEMY_DATABASE_URI": "sqlite:///:memory:",
                "SECRET_KEY": "test-secret",
            }
        )
        self.client = self.app.test_client()

    def tearDown(self):
        with self.app.app_context():
            db.session.remove()
            db.drop_all()

    def _register(self, email="owner@shop.in", password="password123", biz="Test Bakery"):
        return self.client.post(
            "/api/auth/register",
            json={
                "email": email,
                "password": password,
                "owner_name": "Priya",
                "business_name": biz,
                "business_type": "Home Business",
                "location": "Pune",
                "starter_product": "Mango Cake",
                "starter_price": 450,
            },
        )

    def test_health_and_demo_seed(self):
        res = self.client.get("/api/health")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.get_json()["status"], "ok")

        demo = self.client.post("/api/auth/demo")
        self.assertEqual(demo.status_code, 200)
        payload = demo.get_json()
        self.assertEqual(payload["business"]["name"], "Demo Café")
        self.assertGreaterEqual(len(payload["business"]["products"]), 4)

    def test_register_validation_and_login(self):
        bad_email = self.client.post(
            "/api/auth/register",
            json={"email": "not-an-email", "password": "password123", "business_name": "Shop"},
        )
        self.assertEqual(bad_email.status_code, 400)

        short_pw = self.client.post(
            "/api/auth/register",
            json={"email": "a@b.com", "password": "123", "business_name": "Shop"},
        )
        self.assertEqual(short_pw.status_code, 400)

        bad_price = self.client.post(
            "/api/auth/register",
            json={
                "email": "a@b.com",
                "password": "password123",
                "business_name": "Shop",
                "starter_product": "Tea",
                "starter_price": "abc",
            },
        )
        self.assertEqual(bad_price.status_code, 400)

        ok = self._register()
        self.assertEqual(ok.status_code, 201)

        dup = self._register()
        self.assertEqual(dup.status_code, 409)

        login_ok = self.client.post(
            "/api/auth/login", json={"email": "owner@shop.in", "password": "password123"}
        )
        self.assertEqual(login_ok.status_code, 200)

    def test_cross_tenant_isolation(self):
        u1 = self._register("u1@shop.in", biz="Shop One").get_json()
        u2 = self._register("u2@shop.in", biz="Shop Two").get_json()
        h1 = {"Authorization": f"Bearer {u1['token']}"}
        h2 = {"Authorization": f"Bearer {u2['token']}"}

        prod_id = u1["business"]["products"][0]["id"]
        res = self.client.delete(f"/api/business/products/{prod_id}", headers=h2)
        self.assertEqual(res.status_code, 404)

        still_there = self.client.get("/api/business/profile", headers=h1).get_json()
        self.assertEqual(len(still_there["business"]["products"]), 1)

    def test_content_campaign_segments_offers_analytics_flow(self):
        reg = self._register("flow@shop.in", biz="Flow Café").get_json()
        headers = {"Authorization": f"Bearer {reg['token']}"}

        # Bad variation_seed rejected cleanly
        bad_gen = self.client.post(
            "/api/content/generate", json={"variation_seed": "bad"}, headers=headers
        )
        self.assertEqual(bad_gen.status_code, 400)

        gen = self.client.post(
            "/api/content/generate",
            json={"product_name": "Mango Cake", "platform": "WhatsApp", "tone": "Warm & Friendly"},
            headers=headers,
        )
        self.assertEqual(gen.status_code, 201)
        self.assertEqual(len(gen.get_json()["content"]["captions"]), 3)

        # Suggest & save 7-day campaign
        sug = self.client.post(
            "/api/campaigns/suggest",
            json={"product_name": "Mango Cake", "campaign_type": "festival"},
            headers=headers,
        ).get_json()["suggestion"]
        self.assertEqual(len(sug["plan"]), 7)

        bad_save = self.client.post(
            "/api/campaigns",
            json={"title": "Bad", "product_name": "Mango Cake", "plan": "not-a-list"},
            headers=headers,
        )
        self.assertEqual(bad_save.status_code, 400)

        saved = self.client.post("/api/campaigns", json=sug, headers=headers)
        self.assertEqual(saved.status_code, 201)
        cid = saved.get_json()["campaign"]["id"]

        # Segments sum to 100
        segs = self.client.post("/api/segments/generate", json={}, headers=headers)
        self.assertEqual(segs.status_code, 201)
        total_pct = sum(s["size_percent"] for s in segs.get_json()["segments"])
        self.assertEqual(total_pct, 100)

        # Offers & toggle
        offs = self.client.post("/api/offers/generate", json={}, headers=headers)
        self.assertEqual(offs.status_code, 201)
        oid = offs.get_json()["offers"][0]["id"]
        tog = self.client.patch(f"/api/offers/{oid}", json={"is_active": False}, headers=headers)
        self.assertFalse(tog.get_json()["offer"]["is_active"])

        # Analytics update & insights
        upd = self.client.put(
            f"/api/analytics/{cid}",
            json={
                "reach": 2500,
                "clicks": 175,
                "engagement": 310,
                "conversions": 42,
                "revenue": 18900,
            },
            headers=headers,
        )
        self.assertEqual(upd.status_code, 200)
        self.assertEqual(upd.get_json()["analytics"]["ctr"], 7.0)

        ins = self.client.post(
            "/api/analytics/insights", json={"campaign_id": cid}, headers=headers
        )
        self.assertEqual(ins.status_code, 201)
        self.assertGreaterEqual(len(ins.get_json()["report"]["suggestions"]), 3)


if __name__ == "__main__":
    unittest.main()
