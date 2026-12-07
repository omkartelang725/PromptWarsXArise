import json
from werkzeug.security import generate_password_hash
from extensions import db
from models import (
    User,
    Business,
    Product,
    GeneratedContent,
    Campaign,
    CampaignAnalytics,
    CustomerSegment,
    Offer,
    ImprovementReport,
)


def seed_demo_data():
    """Populate SQLite with a complete, realistic Demo Café account if not already present."""
    existing = User.query.filter_by(email="demo@marketmate.ai").first()
    if existing:
        return existing

    user = User(
        email="demo@marketmate.ai",
        password_hash=generate_password_hash("demo123"),
        owner_name="Aarav Sharma",
    )
    db.session.add(user)
    db.session.flush()

    business = Business(
        user_id=user.id,
        name="Demo Café",
        business_type="Café & Bakery",
        location="Indiranagar, Bengaluru",
        target_audience="College students, remote workers, neighborhood families",
        brand_tone="Warm & Friendly",
    )
    db.session.add(business)
    db.session.flush()

    products = [
        Product(
            business_id=business.id,
            name="Hazelnut Cold Brew",
            price=220,
            description="18-hour slow-steeped Arabica cold brew topped with roasted hazelnut cream foam.",
        ),
        Product(
            business_id=business.id,
            name="Belgian Chocolate Croissant",
            price=180,
            description="Flaky butter croissant baked fresh every morning with dark Belgian chocolate.",
        ),
        Product(
            business_id=business.id,
            name="Peri-Peri Paneer Panini",
            price=260,
            description="Grilled artisan ciabatta stuffed with smoky peri-peri paneer, cheddar, and herb mayo.",
        ),
        Product(
            business_id=business.id,
            name="Weekend Brunch Box for 2",
            price=649,
            description="2 Cold Brews + 2 Croissants + 1 Panini in a takeaway brunch box.",
        ),
    ]
    db.session.add_all(products)

    contents = [
        GeneratedContent(
            business_id=business.id,
            product_name="Hazelnut Cold Brew",
            platform="Instagram",
            tone="Warm & Friendly",
            captions_json=json.dumps([
                "Beat the afternoon slump in Indiranagar with our 18-hour Hazelnut Cold Brew ✨ Smooth, nutty, and chilled to perfection. Tag your coffee buddy below! 👇",
                "POV: You found your new favorite work-from-café ritual at Demo Café. 🧊☕ Fresh batch pouring all day!",
                "Slow-steeped for 18 hours so your Tuesday feels like a weekend. Swing by Demo Café and ask for the Hazelnut Cold Brew!",
            ]),
            hashtags_json=json.dumps([
                "#DemoCafe", "#HazelnutColdBrew", "#IndiranagarEats", "#BengaluruCoffee",
                "#SupportLocal", "#CafeVibes", "#ColdBrewSeason", "#WorkFromCafe",
            ]),
            promo_text="Walk into Demo Café in Indiranagar before 5 PM today and mention 'BREW15' for 15% off your Hazelnut Cold Brew!",
            ai_mode="smart_fallback",
        ),
    ]
    db.session.add_all(contents)

    campaigns_seed = [
        {
            "title": "Cold Brew & Croissant Morning Launch",
            "campaign_type": "launch",
            "product_name": "Hazelnut Cold Brew",
            "target_audience": "Remote workers & morning commuters",
            "summary": "Introduce the new 18-hour Hazelnut Cold Brew paired with morning croissants through teasers, WhatsApp VIP invites, and walk-in combo perks.",
            "status": "Active",
            "plan": [
                {"day": 1, "channel": "Instagram", "post_idea": "Close-up pour Reel of hazelnut cream cascading into iced cold brew.", "timing": "9:00 AM"},
                {"day": 2, "channel": "WhatsApp", "post_idea": "Send early-bird tasting pass to 120 neighborhood regulars.", "timing": "10:30 AM"},
                {"day": 3, "channel": "Facebook", "post_idea": "Share behind-the-scenes story of our 18-hour Arabica steeping process.", "timing": "1:00 PM"},
                {"day": 4, "channel": "Instagram", "post_idea": "Launch 'Morning Power Duo' combo graphic (₹349 instead of ₹400).", "timing": "8:30 AM"},
                {"day": 5, "channel": "In-Store", "post_idea": "Counter tent card with QR code for free extra shot on Google review.", "timing": "All Day"},
                {"day": 6, "channel": "WhatsApp", "post_idea": "Saturday brunch reminder status with quick pre-order link.", "timing": "10:00 AM"},
                {"day": 7, "channel": "Instagram", "post_idea": "Carousel of customer selfies & weekend recap story poll.", "timing": "6:30 PM"},
            ],
            "analytics": {
                "reach": 4850,
                "clicks": 412,
                "engagement": 690,
                "conversions": 94,
                "revenue": 26800,
                "channels": [
                    {"name": "Instagram", "value": 52},
                    {"name": "WhatsApp", "value": 31},
                    {"name": "Facebook", "value": 17},
                ],
                "daily": [
                    {"day": "Day 1", "reach": 520, "clicks": 38, "revenue": 2100},
                    {"day": "Day 2", "reach": 610, "clicks": 54, "revenue": 3200},
                    {"day": "Day 3", "reach": 590, "clicks": 45, "revenue": 2800},
                    {"day": "Day 4", "reach": 780, "clicks": 72, "revenue": 4600},
                    {"day": "Day 5", "reach": 720, "clicks": 63, "revenue": 4100},
                    {"day": "Day 6", "reach": 860, "clicks": 76, "revenue": 5400},
                    {"day": "Day 7", "reach": 770, "clicks": 64, "revenue": 4600},
                ],
            },
        },
        {
            "title": "Student Study Hour Happy Deals",
            "campaign_type": "loyalty",
            "product_name": "Peri-Peri Paneer Panini",
            "target_audience": "College students & Gen-Z",
            "summary": "Boost slow afternoon hours (2 PM – 6 PM) with student ID perks, study-group combos, and Instagram Story tag rewards.",
            "status": "Active",
            "plan": [
                {"day": 1, "channel": "Instagram", "post_idea": "Meme Reel about surviving deadlines with coffee + free Wi-Fi.", "timing": "4:30 PM"},
                {"day": 2, "channel": "In-Store", "post_idea": "Table sticker: 'Show Student ID for 20% off Paninis (2–6 PM)'.", "timing": "2:00 PM"},
                {"day": 3, "channel": "WhatsApp", "post_idea": "Broadcast 'Bring 2 friends, get 1 free Chocolate Croissant' deal.", "timing": "3:00 PM"},
                {"day": 4, "channel": "Instagram", "post_idea": "Poll sticker asking favorite study snack: Panini vs Croissant.", "timing": "5:00 PM"},
                {"day": 5, "channel": "Facebook", "post_idea": "Post cozy corner seating photos highlighting power outlets & Wi-Fi speed.", "timing": "12:30 PM"},
                {"day": 6, "channel": "Instagram", "post_idea": "Repost 5 student study stories tagging @democafe.", "timing": "6:00 PM"},
                {"day": 7, "channel": "WhatsApp", "post_idea": "Announce winner of weekly free cold brew draw from stamp cards.", "timing": "7:00 PM"},
            ],
            "analytics": {
                "reach": 3420,
                "clicks": 298,
                "engagement": 510,
                "conversions": 76,
                "revenue": 19400,
                "channels": [
                    {"name": "Instagram", "value": 58},
                    {"name": "WhatsApp", "value": 28},
                    {"name": "Facebook", "value": 14},
                ],
                "daily": [
                    {"day": "Day 1", "reach": 410, "clicks": 32, "revenue": 1800},
                    {"day": "Day 2", "reach": 440, "clicks": 36, "revenue": 2200},
                    {"day": "Day 3", "reach": 490, "clicks": 44, "revenue": 2900},
                    {"day": "Day 4", "reach": 510, "clicks": 46, "revenue": 3100},
                    {"day": "Day 5", "reach": 480, "clicks": 41, "revenue": 2700},
                    {"day": "Day 6", "reach": 560, "clicks": 52, "revenue": 3500},
                    {"day": "Day 7", "reach": 530, "clicks": 47, "revenue": 3200},
                ],
            },
        },
        {
            "title": "Weekend Brunch Box Local Blast",
            "campaign_type": "festival",
            "product_name": "Weekend Brunch Box for 2",
            "target_audience": "Neighborhood families & couples",
            "summary": "Drive high-ticket weekend takeaway & dine-in orders with curated Brunch Boxes promoted across WhatsApp and Instagram.",
            "status": "Completed",
            "plan": [
                {"day": 1, "channel": "Instagram", "post_idea": "Unboxing Reel of the Weekend Brunch Box for 2.", "timing": "6:00 PM"},
                {"day": 2, "channel": "Facebook", "post_idea": "Neighborhood family brunch spotlight with pre-order phone number.", "timing": "11:30 AM"},
                {"day": 3, "channel": "WhatsApp", "post_idea": "Pre-book Friday message: 'Skip the kitchen this Sunday!'", "timing": "5:00 PM"},
                {"day": 4, "channel": "Instagram", "post_idea": "Countdown story for limited 30 Brunch Boxes per weekend.", "timing": "7:00 PM"},
                {"day": 5, "channel": "WhatsApp", "post_idea": "Saturday morning '12 boxes left for today' urgency update.", "timing": "9:30 AM"},
                {"day": 6, "channel": "In-Store", "post_idea": "Handwritten thank-you note + ₹50 next-visit voucher inside every box.", "timing": "All Day"},
                {"day": 7, "channel": "Instagram", "post_idea": "Sunday Sold-Out appreciation post & waitlist link for next weekend.", "timing": "4:00 PM"},
            ],
            "analytics": {
                "reach": 6150,
                "clicks": 540,
                "engagement": 880,
                "conversions": 118,
                "revenue": 41250,
                "channels": [
                    {"name": "Instagram", "value": 44},
                    {"name": "WhatsApp", "value": 41},
                    {"name": "Facebook", "value": 15},
                ],
                "daily": [
                    {"day": "Day 1", "reach": 680, "clicks": 55, "revenue": 3800},
                    {"day": "Day 2", "reach": 720, "clicks": 60, "revenue": 4200},
                    {"day": "Day 3", "reach": 850, "clicks": 78, "revenue": 5900},
                    {"day": "Day 4", "reach": 910, "clicks": 82, "revenue": 6400},
                    {"day": "Day 5", "reach": 1020, "clicks": 95, "revenue": 7800},
                    {"day": "Day 6", "reach": 1120, "clicks": 98, "revenue": 7950},
                    {"day": "Day 7", "reach": 850, "clicks": 72, "revenue": 5200},
                ],
            },
        },
    ]

    for cdata in campaigns_seed:
        camp = Campaign(
            business_id=business.id,
            title=cdata["title"],
            campaign_type=cdata["campaign_type"],
            product_name=cdata["product_name"],
            target_audience=cdata["target_audience"],
            summary=cdata["summary"],
            status=cdata["status"],
            plan_json=json.dumps(cdata["plan"]),
        )
        db.session.add(camp)
        db.session.flush()
        a = cdata["analytics"]
        analytics = CampaignAnalytics(
            campaign_id=camp.id,
            reach=a["reach"],
            clicks=a["clicks"],
            engagement=a["engagement"],
            conversions=a["conversions"],
            revenue=a["revenue"],
            channel_breakdown_json=json.dumps(a["channels"]),
            daily_trend_json=json.dumps(a["daily"]),
        )
        db.session.add(analytics)

    segments = [
        CustomerSegment(
            business_id=business.id,
            name="College Students & Gen-Z",
            size_percent=35,
            estimated_count=490,
            description="Hangout groups and campus regulars near Indiranagar looking for iced drinks, Wi-Fi, and affordable combos.",
            interests_json=json.dumps(["Cold brews", "Instagram reels", "Study combos"]),
            best_channel="Instagram",
            peak_time="4 PM - 8 PM",
        ),
        CustomerSegment(
            business_id=business.id,
            name="Remote Workers & Freelancers",
            size_percent=25,
            estimated_count=350,
            description="Weekday solo regulars staying 2–3 hours who order coffee + savory paninis and value quiet seating.",
            interests_json=json.dumps(["Work-friendly seating", "Loyalty passes", "Artisan coffee"]),
            best_channel="WhatsApp",
            peak_time="11 AM - 4 PM",
        ),
        CustomerSegment(
            business_id=business.id,
            name="Neighborhood Families",
            size_percent=25,
            estimated_count=350,
            description="Weekend brunch visitors and takeaway box buyers ordering for family gatherings and celebrations.",
            interests_json=json.dumps(["Weekend Brunch Boxes", "Fresh bakery", "Value packs"]),
            best_channel="WhatsApp",
            peak_time="9 AM - 12 PM",
        ),
        CustomerSegment(
            business_id=business.id,
            name="Morning Office Commuters",
            size_percent=15,
            estimated_count=210,
            description="Quick grab-and-go buyers looking for fast service and morning coffee + croissant pairings.",
            interests_json=json.dumps(["Express pickup", "Morning combos", "Pre-orders"]),
            best_channel="Facebook",
            peak_time="8 AM - 10:30 AM",
        ),
    ]
    db.session.add_all(segments)

    offers = [
        Offer(
            business_id=business.id,
            title="Mid-Week Cold Brew BOGO 50%",
            offer_type="BOGO",
            target_segment="College Students & Gen-Z",
            discount_percent=50,
            description="Buy 1 Hazelnut Cold Brew and get the 2nd at 50% off every Wednesday between 3 PM and 6 PM.",
            promo_code="WEDBOGO",
            expected_impact="+28% slow-afternoon footfall",
            is_active=True,
        ),
        Offer(
            business_id=business.id,
            title="Workday Power Combo",
            offer_type="Combo",
            target_segment="Remote Workers & Freelancers",
            discount_percent=18,
            description="Pair any Cold Brew with a Peri-Peri Paneer Panini at ₹390 (save 18%) between 12 PM and 4 PM.",
            promo_code="WORK18",
            expected_impact="+22% average order value",
            is_active=True,
        ),
        Offer(
            business_id=business.id,
            title="Neighbor Welcome First Order",
            offer_type="First-Order Discount",
            target_segment="Morning Office Commuters",
            discount_percent=15,
            description="15% off first walk-in or WhatsApp pre-order above ₹250. Builds direct WhatsApp broadcast list.",
            promo_code="HELLO15",
            expected_impact="+31% new customer repeat signups",
            is_active=True,
        ),
        Offer(
            business_id=business.id,
            title="5-Visit Café Stamp Card",
            offer_type="Loyalty",
            target_segment="Neighborhood Families",
            discount_percent=20,
            description="Buy 4 coffees or brunch items in 30 days and get your 5th item (up to ₹220) completely free.",
            promo_code="VIP5FREE",
            expected_impact="+35% monthly repeat visits",
            is_active=True,
        ),
    ]
    db.session.add_all(offers)

    report = ImprovementReport(
        business_id=business.id,
        campaign_id=None,
        worked_summary="'Weekend Brunch Box Local Blast' generated the highest revenue (₹41,250) with WhatsApp driving 41% of its orders. Instagram Reels also delivered strong discovery for Hazelnut Cold Brew.",
        didnt_work_summary="Facebook averaged only 15% traffic share across campaigns and had lower click-through rates on static afternoon posts. Mid-week daytime slots remain under-utilized.",
        suggestions_json=json.dumps([
            {
                "category": "Best Posting Time",
                "priority": "High",
                "title": "Move Instagram Reels to 5:30 PM – 7:30 PM",
                "action": "Evening posts outperformed noon posts by 1.8x in engagement. Schedule product pours right before college & office wrap-up.",
                "expected_lift": "+22% engagement",
            },
            {
                "category": "Weak Channel",
                "priority": "High",
                "title": "Shift Facebook budget/effort to WhatsApp Status",
                "action": "Facebook contributed under 16% of clicks. Repurpose those creatives into Friday WhatsApp Status brunch reminders with 1-tap reply.",
                "expected_lift": "+25% weekend orders",
            },
            {
                "category": "Offer Tweak",
                "priority": "Medium",
                "title": "Add ₹300 minimum spend on First-Order 15% code",
                "action": "Protect margins on single croissants by bundling HELLO15 with a coffee + bakery pairing.",
                "expected_lift": "+16% net margin",
            },
            {
                "category": "Content Angle",
                "priority": "Medium",
                "title": "Feature neighborhood callouts in first line",
                "action": "Start captions with 'Indiranagar, your weekend brunch is sorted' so local scrollers immediately recognize proximity.",
                "expected_lift": "+14% local CTR",
            },
        ]),
        ai_mode="smart_fallback",
    )
    db.session.add(report)
    db.session.commit()
    return user
