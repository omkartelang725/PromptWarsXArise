import json
from datetime import UTC, datetime

from extensions import db


def utc_now():
    return datetime.now(UTC)


class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(256), nullable=False)
    owner_name = db.Column(db.String(120), nullable=False, default="Business Owner")
    created_at = db.Column(db.DateTime, default=utc_now)

    business = db.relationship(
        "Business", backref="owner", uselist=False, cascade="all, delete-orphan"
    )

    def to_dict(self):
        return {
            "id": self.id,
            "email": self.email,
            "owner_name": self.owner_name,
        }


class Business(db.Model):
    __tablename__ = "businesses"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(
        db.Integer, db.ForeignKey("users.id"), nullable=False, unique=True, index=True
    )
    name = db.Column(db.String(150), nullable=False)
    business_type = db.Column(db.String(80), nullable=False, default="Café")
    location = db.Column(db.String(150), nullable=False, default="Indiranagar, Bengaluru")
    target_audience = db.Column(
        db.String(300),
        nullable=False,
        default="College students, remote workers, neighborhood families",
    )
    brand_tone = db.Column(db.String(80), nullable=False, default="Warm & Friendly")
    created_at = db.Column(db.DateTime, default=utc_now)

    products = db.relationship(
        "Product", backref="business", cascade="all, delete-orphan", order_by="Product.id"
    )
    contents = db.relationship(
        "GeneratedContent",
        backref="business",
        cascade="all, delete-orphan",
        order_by="GeneratedContent.created_at.desc()",
    )
    campaigns = db.relationship(
        "Campaign",
        backref="business",
        cascade="all, delete-orphan",
        order_by="Campaign.created_at.desc()",
    )
    segments = db.relationship(
        "CustomerSegment",
        backref="business",
        cascade="all, delete-orphan",
        order_by="CustomerSegment.size_percent.desc()",
    )
    offers = db.relationship(
        "Offer",
        backref="business",
        cascade="all, delete-orphan",
        order_by="Offer.created_at.desc()",
    )

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "name": self.name,
            "business_type": self.business_type,
            "location": self.location,
            "target_audience": self.target_audience,
            "brand_tone": self.brand_tone,
            "products": [p.to_dict() for p in self.products],
        }


class Product(db.Model):
    __tablename__ = "products"

    id = db.Column(db.Integer, primary_key=True)
    business_id = db.Column(db.Integer, db.ForeignKey("businesses.id"), nullable=False, index=True)
    name = db.Column(db.String(150), nullable=False)
    price = db.Column(db.Float, nullable=False, default=0.0)
    description = db.Column(db.Text, nullable=False, default="")
    created_at = db.Column(db.DateTime, default=utc_now)

    def to_dict(self):
        return {
            "id": self.id,
            "business_id": self.business_id,
            "name": self.name,
            "price": self.price,
            "description": self.description,
        }


class GeneratedContent(db.Model):
    __tablename__ = "generated_contents"

    id = db.Column(db.Integer, primary_key=True)
    business_id = db.Column(db.Integer, db.ForeignKey("businesses.id"), nullable=False, index=True)
    product_name = db.Column(db.String(150), nullable=False)
    platform = db.Column(db.String(50), nullable=False)
    tone = db.Column(db.String(80), nullable=False)
    captions_json = db.Column(db.Text, nullable=False)
    hashtags_json = db.Column(db.Text, nullable=False)
    promo_text = db.Column(db.Text, nullable=False)
    ai_mode = db.Column(db.String(40), nullable=False, default="smart_fallback")
    created_at = db.Column(db.DateTime, default=utc_now, index=True)

    def to_dict(self):
        return {
            "id": self.id,
            "business_id": self.business_id,
            "product_name": self.product_name,
            "platform": self.platform,
            "tone": self.tone,
            "captions": json.loads(self.captions_json or "[]"),
            "hashtags": json.loads(self.hashtags_json or "[]"),
            "promo_text": self.promo_text,
            "ai_mode": self.ai_mode,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class Campaign(db.Model):
    __tablename__ = "campaigns"

    id = db.Column(db.Integer, primary_key=True)
    business_id = db.Column(db.Integer, db.ForeignKey("businesses.id"), nullable=False, index=True)
    title = db.Column(db.String(180), nullable=False)
    campaign_type = db.Column(db.String(50), nullable=False, default="launch")
    product_name = db.Column(db.String(150), nullable=False)
    target_audience = db.Column(db.String(200), nullable=False)
    summary = db.Column(db.Text, nullable=False, default="")
    status = db.Column(db.String(40), nullable=False, default="Active")
    plan_json = db.Column(db.Text, nullable=False, default="[]")
    created_at = db.Column(db.DateTime, default=utc_now)

    analytics = db.relationship(
        "CampaignAnalytics", backref="campaign", uselist=False, cascade="all, delete-orphan"
    )

    def to_dict(self):
        return {
            "id": self.id,
            "business_id": self.business_id,
            "title": self.title,
            "campaign_type": self.campaign_type,
            "product_name": self.product_name,
            "target_audience": self.target_audience,
            "summary": self.summary,
            "status": self.status,
            "plan": json.loads(self.plan_json or "[]"),
            "analytics": self.analytics.to_dict() if self.analytics else None,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class CampaignAnalytics(db.Model):
    __tablename__ = "campaign_analytics"

    id = db.Column(db.Integer, primary_key=True)
    campaign_id = db.Column(
        db.Integer, db.ForeignKey("campaigns.id"), nullable=False, unique=True, index=True
    )
    reach = db.Column(db.Integer, nullable=False, default=0)
    clicks = db.Column(db.Integer, nullable=False, default=0)
    engagement = db.Column(db.Integer, nullable=False, default=0)
    conversions = db.Column(db.Integer, nullable=False, default=0)
    revenue = db.Column(db.Float, nullable=False, default=0.0)
    channel_breakdown_json = db.Column(db.Text, nullable=False, default="[]")
    daily_trend_json = db.Column(db.Text, nullable=False, default="[]")
    updated_at = db.Column(db.DateTime, default=utc_now, onupdate=utc_now)

    def to_dict(self):
        engagement_rate = round((self.engagement / self.reach) * 100, 1) if self.reach > 0 else 0.0
        ctr = round((self.clicks / self.reach) * 100, 1) if self.reach > 0 else 0.0
        return {
            "id": self.id,
            "campaign_id": self.campaign_id,
            "reach": self.reach,
            "clicks": self.clicks,
            "engagement": self.engagement,
            "engagement_rate": engagement_rate,
            "ctr": ctr,
            "conversions": self.conversions,
            "revenue": self.revenue,
            "channel_breakdown": json.loads(self.channel_breakdown_json or "[]"),
            "daily_trend": json.loads(self.daily_trend_json or "[]"),
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }


class CustomerSegment(db.Model):
    __tablename__ = "customer_segments"

    id = db.Column(db.Integer, primary_key=True)
    business_id = db.Column(db.Integer, db.ForeignKey("businesses.id"), nullable=False, index=True)
    name = db.Column(db.String(120), nullable=False)
    size_percent = db.Column(db.Integer, nullable=False, default=25)
    estimated_count = db.Column(db.Integer, nullable=False, default=150)
    description = db.Column(db.Text, nullable=False, default="")
    interests_json = db.Column(db.Text, nullable=False, default="[]")
    best_channel = db.Column(db.String(60), nullable=False, default="Instagram")
    peak_time = db.Column(db.String(80), nullable=False, default="5 PM - 8 PM")
    created_at = db.Column(db.DateTime, default=utc_now)

    def to_dict(self):
        return {
            "id": self.id,
            "business_id": self.business_id,
            "name": self.name,
            "size_percent": self.size_percent,
            "estimated_count": self.estimated_count,
            "description": self.description,
            "interests": json.loads(self.interests_json or "[]"),
            "best_channel": self.best_channel,
            "peak_time": self.peak_time,
        }


class Offer(db.Model):
    __tablename__ = "offers"

    id = db.Column(db.Integer, primary_key=True)
    business_id = db.Column(db.Integer, db.ForeignKey("businesses.id"), nullable=False, index=True)
    title = db.Column(db.String(150), nullable=False)
    offer_type = db.Column(db.String(60), nullable=False)
    target_segment = db.Column(db.String(120), nullable=False)
    discount_percent = db.Column(db.Integer, nullable=False, default=15)
    description = db.Column(db.Text, nullable=False, default="")
    promo_code = db.Column(db.String(40), nullable=False, default="LOCAL15")
    expected_impact = db.Column(db.String(180), nullable=False, default="+18% repeat visits")
    is_active = db.Column(db.Boolean, nullable=False, default=True)
    created_at = db.Column(db.DateTime, default=utc_now)

    def to_dict(self):
        return {
            "id": self.id,
            "business_id": self.business_id,
            "title": self.title,
            "offer_type": self.offer_type,
            "target_segment": self.target_segment,
            "discount_percent": self.discount_percent,
            "description": self.description,
            "promo_code": self.promo_code,
            "expected_impact": self.expected_impact,
            "is_active": self.is_active,
        }


class ImprovementReport(db.Model):
    __tablename__ = "improvement_reports"

    id = db.Column(db.Integer, primary_key=True)
    business_id = db.Column(db.Integer, db.ForeignKey("businesses.id"), nullable=False, index=True)
    campaign_id = db.Column(db.Integer, db.ForeignKey("campaigns.id"), nullable=True, index=True)
    worked_summary = db.Column(db.Text, nullable=False)
    didnt_work_summary = db.Column(db.Text, nullable=False)
    suggestions_json = db.Column(db.Text, nullable=False, default="[]")
    ai_mode = db.Column(db.String(40), nullable=False, default="smart_fallback")
    created_at = db.Column(db.DateTime, default=utc_now, index=True)

    def to_dict(self):
        return {
            "id": self.id,
            "business_id": self.business_id,
            "campaign_id": self.campaign_id,
            "worked_summary": self.worked_summary,
            "didnt_work_summary": self.didnt_work_summary,
            "suggestions": json.loads(self.suggestions_json or "[]"),
            "ai_mode": self.ai_mode,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
