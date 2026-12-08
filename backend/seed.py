import json

from sqlalchemy.exc import IntegrityError

from extensions import db
from models import (
    Business,
    Campaign,
    CampaignAnalytics,
    CustomerSegment,
    GeneratedContent,
    ImprovementReport,
    Offer,
    Product,
    User,
)
from routes.auth_utils import hash_password


def seed_demo_data():
    existing = User.query.filter_by(email="demo@marketmate.ai").first()
    if existing:
        return existing

    user = User(
        email="demo@marketmate.ai",
        password_hash=hash_password("demo123"),
        owner_name="Aarav Sharma",
    )
    db.session.add(user)
    db.session.flush()

    business = Business(
        user_id=user.id,
        name="Demo Café",
        business_type="Café & Bakery",
        location="12th Main, Indiranagar, Bengaluru",
        target_audience="Students near campus, weekday remote workers, local families",
        brand_tone="Warm & Friendly",
    )
    db.session.add(business)
    db.session.flush()

    products = [
        Product(
            business_id=business.id,
            name="Hazelnut Cold Brew",
            price=215,
            description="18-hour steeped Arabica cold brew with roasted hazelnut foam.",
        ),
        Product(
            business_id=business.id,
            name="Belgian Chocolate Croissant",
            price=175,
            description="Butter croissant baked at 7 AM with dark chocolate filling.",
        ),
        Product(
            business_id=business.id,
            name="Peri-Peri Paneer Panini",
            price=255,
            description="Grilled ciabatta with smoky peri-peri paneer and herb mayo.",
        ),
        Product(
            business_id=business.id,
            name="Weekend Brunch Box",
            price=635,
            description="2 Cold Brews, 2 Croissants, and 1 Panini packed for takeaway.",
        ),
    ]
    db.session.add_all(products)

    contents = [
        GeneratedContent(
            business_id=business.id,
            product_name="Hazelnut Cold Brew",
            platform="WhatsApp",
            tone="Warm & Friendly",
            captions_json=json.dumps(
                [
                    "Beat the 3 PM Indiranagar heat with our 18-hour Hazelnut Cold Brew (₹215). Reply ORDER and we will keep one chilled for your pickup.",
                    "Fresh batch of Hazelnut Cold Brew just went into the chiller on 12th Main. Drop in before 6 PM or message us for takeaway.",
                    "Skip the instant coffee today—swing by Demo Café for a slow-steeped Hazelnut Cold Brew and pair it with a warm croissant.",
                ]
            ),
            hashtags_json=json.dumps(
                [
                    "#DemoCafe",
                    "#HazelnutColdBrew",
                    "#Indiranagar",
                    "#BengaluruCoffee",
                    "#12thMain",
                    "#LocalCafe",
                    "#ColdBrew",
                    "#NeighborhoodSpot",
                ]
            ),
            promo_text="Drop by Demo Café on 12th Main before 6 PM and mention BREW14 for ₹30 off any Hazelnut Cold Brew.",
            ai_mode="smart_fallback",
        ),
    ]
    db.session.add_all(contents)

    campaigns_seed = [
        {
            "title": "Friday lunch rush combo",
            "campaign_type": "launch",
            "product_name": "Peri-Peri Paneer Panini",
            "target_audience": "Weekday remote workers & nearby offices",
            "summary": "Convert 12:30–3 PM weekday footfall on 12th Main with a quick Panini + Cold Brew combo promoted on WhatsApp and Instagram.",
            "status": "Active",
            "plan": [
                {
                    "day": 1,
                    "channel": "Instagram",
                    "post_idea": "Short grill-press video of Peri-Peri Paneer Panini with ₹395 lunch combo price.",
                    "timing": "11:30 AM",
                },
                {
                    "day": 2,
                    "channel": "WhatsApp",
                    "post_idea": "Send 11 AM lunch broadcast to neighborhood office regulars with pre-order reply.",
                    "timing": "11:00 AM",
                },
                {
                    "day": 3,
                    "channel": "Facebook",
                    "post_idea": "Photo post showing seating, Wi-Fi speed, and Friday lunch rush menu.",
                    "timing": "12:15 PM",
                },
                {
                    "day": 4,
                    "channel": "Instagram",
                    "post_idea": "Story poll: 'Spicy Panini or Chocolate Croissant for your 3 PM break?'",
                    "timing": "2:30 PM",
                },
                {
                    "day": 5,
                    "channel": "In-Store",
                    "post_idea": "Counter card offering ₹40 off next visit when ordering Friday lunch combo.",
                    "timing": "12:00 PM",
                },
                {
                    "day": 6,
                    "channel": "WhatsApp",
                    "post_idea": "Saturday brunch reminder status with direct takeaway menu card.",
                    "timing": "9:45 AM",
                },
                {
                    "day": 7,
                    "channel": "Instagram",
                    "post_idea": "Customer counter photo recap & announce next week's combo hours.",
                    "timing": "5:30 PM",
                },
            ],
            "analytics": {
                "reach": 4837,
                "clicks": 301,
                "engagement": 614,
                "conversions": 83,
                "revenue": 18430,
                "channels": [
                    {"name": "Instagram", "value": 49},
                    {"name": "WhatsApp", "value": 36},
                    {"name": "Facebook", "value": 15},
                ],
                "daily": [
                    {"day": "Mon", "reach": 512, "clicks": 29, "revenue": 1640},
                    {"day": "Tue", "reach": 584, "clicks": 36, "revenue": 2150},
                    {"day": "Wed", "reach": 619, "clicks": 38, "revenue": 2290},
                    {"day": "Thu", "reach": 742, "clicks": 49, "revenue": 3120},
                    {"day": "Fri", "reach": 918, "clicks": 64, "revenue": 4180},
                    {"day": "Sat", "reach": 824, "clicks": 48, "revenue": 2940},
                    {"day": "Sun", "reach": 638, "clicks": 37, "revenue": 2110},
                ],
            },
        },
        {
            "title": "Students near campus pass",
            "campaign_type": "loyalty",
            "product_name": "Hazelnut Cold Brew",
            "target_audience": "Students near campus",
            "summary": "Fill quiet 3–6 PM tables by offering student ID combos and stamp-card perks shared via Instagram Stories.",
            "status": "Active",
            "plan": [
                {
                    "day": 1,
                    "channel": "Instagram",
                    "post_idea": "Reel showing quiet corner tables + ₹215 Cold Brew under afternoon sun.",
                    "timing": "3:15 PM",
                },
                {
                    "day": 2,
                    "channel": "In-Store",
                    "post_idea": "Table sticker: 'College ID gets 15% off between 3 PM and 6 PM'.",
                    "timing": "3:00 PM",
                },
                {
                    "day": 3,
                    "channel": "WhatsApp",
                    "post_idea": "Broadcast 'Bring 2 classmates, get 1 Croissant free' afternoon message.",
                    "timing": "2:45 PM",
                },
                {
                    "day": 4,
                    "channel": "Instagram",
                    "post_idea": "Story countdown to Friday afternoon BOGO Cold Brew hour.",
                    "timing": "4:30 PM",
                },
                {
                    "day": 5,
                    "channel": "Facebook",
                    "post_idea": "Post neighborhood study-table guide mentioning power sockets & Wi-Fi.",
                    "timing": "1:30 PM",
                },
                {
                    "day": 6,
                    "channel": "Instagram",
                    "post_idea": "Repost 4 student café stories tagging Demo Café.",
                    "timing": "5:45 PM",
                },
                {
                    "day": 7,
                    "channel": "WhatsApp",
                    "post_idea": "Message stamp-card holders with 1-tap reminder for 5th free drink.",
                    "timing": "6:15 PM",
                },
            ],
            "analytics": {
                "reach": 3284,
                "clicks": 219,
                "engagement": 447,
                "conversions": 68,
                "revenue": 14620,
                "channels": [
                    {"name": "Instagram", "value": 56},
                    {"name": "WhatsApp", "value": 31},
                    {"name": "Facebook", "value": 13},
                ],
                "daily": [
                    {"day": "Mon", "reach": 389, "clicks": 24, "revenue": 1480},
                    {"day": "Tue", "reach": 421, "clicks": 28, "revenue": 1760},
                    {"day": "Wed", "reach": 468, "clicks": 32, "revenue": 2140},
                    {"day": "Thu", "reach": 495, "clicks": 34, "revenue": 2290},
                    {"day": "Fri", "reach": 547, "clicks": 39, "revenue": 2680},
                    {"day": "Sat", "reach": 518, "clicks": 33, "revenue": 2310},
                    {"day": "Sun", "reach": 446, "clicks": 29, "revenue": 1960},
                ],
            },
        },
        {
            "title": "Diwali weekend push",
            "campaign_type": "festival",
            "product_name": "Weekend Brunch Box",
            "target_audience": "Neighborhood families & gifting buyers",
            "summary": "Drive pre-booked takeaway Brunch Boxes across Indiranagar using WhatsApp broadcasts and limited-batch countdowns.",
            "status": "Completed",
            "plan": [
                {
                    "day": 1,
                    "channel": "Instagram",
                    "post_idea": "Close-up packing Reel of the ₹635 Brunch Box with festive ribbon.",
                    "timing": "6:00 PM",
                },
                {
                    "day": 2,
                    "channel": "Facebook",
                    "post_idea": "Family brunch box post for weekend house visits with pickup phone number.",
                    "timing": "11:15 AM",
                },
                {
                    "day": 3,
                    "channel": "WhatsApp",
                    "post_idea": "Pre-order broadcast: 'Reserve your Sunday Brunch Box before 8 PM Friday'.",
                    "timing": "4:45 PM",
                },
                {
                    "day": 4,
                    "channel": "Instagram",
                    "post_idea": "Story update: 'Only 14 takeaway boxes left for Saturday morning'.",
                    "timing": "7:15 PM",
                },
                {
                    "day": 5,
                    "channel": "WhatsApp",
                    "post_idea": "Morning pickup slot confirmation & quick add-on croissant prompt.",
                    "timing": "9:15 AM",
                },
                {
                    "day": 6,
                    "channel": "In-Store",
                    "post_idea": "Slip handwritten ₹50 next-visit voucher inside every Brunch Box.",
                    "timing": "All Day",
                },
                {
                    "day": 7,
                    "channel": "Instagram",
                    "post_idea": "Thank-you post with Sunday sold-out board & waitlist link.",
                    "timing": "4:30 PM",
                },
            ],
            "analytics": {
                "reach": 5912,
                "clicks": 438,
                "engagement": 819,
                "conversions": 109,
                "revenue": 34190,
                "channels": [
                    {"name": "Instagram", "value": 42},
                    {"name": "WhatsApp", "value": 44},
                    {"name": "Facebook", "value": 14},
                ],
                "daily": [
                    {"day": "Mon", "reach": 640, "clicks": 44, "revenue": 3180},
                    {"day": "Tue", "reach": 695, "clicks": 49, "revenue": 3620},
                    {"day": "Wed", "reach": 812, "clicks": 63, "revenue": 4890},
                    {"day": "Thu", "reach": 874, "clicks": 67, "revenue": 5340},
                    {"day": "Fri", "reach": 996, "clicks": 78, "revenue": 6410},
                    {"day": "Sat", "reach": 1085, "clicks": 81, "revenue": 6580},
                    {"day": "Sun", "reach": 810, "clicks": 56, "revenue": 4170},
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
            name="Students near campus",
            size_percent=37,
            estimated_count=463,
            description="Afternoon hangout groups looking for iced coffee, Wi-Fi, and sub-₹250 bites.",
            interests_json=json.dumps(["Cold brew", "Afternoon combos", "Story tags"]),
            best_channel="Instagram",
            peak_time="3:30 PM – 6:30 PM",
        ),
        CustomerSegment(
            business_id=business.id,
            name="Weekday remote workers",
            size_percent=26,
            estimated_count=325,
            description="Solo regulars working 2–3 hours who order lunch paninis and afternoon refills.",
            interests_json=json.dumps(["Quiet seating", "Lunch combos", "Loyalty stamps"]),
            best_channel="WhatsApp",
            peak_time="11:30 AM – 3:30 PM",
        ),
        CustomerSegment(
            business_id=business.id,
            name="Neighborhood families",
            size_percent=23,
            estimated_count=288,
            description="Weekend Indiranagar households picking up Brunch Boxes and fresh bakery items.",
            interests_json=json.dumps(["Takeaway boxes", "Fresh croissants", "Weekend specials"]),
            best_channel="WhatsApp",
            peak_time="9:00 AM – 12:00 PM",
        ),
        CustomerSegment(
            business_id=business.id,
            name="Morning office walkers",
            size_percent=14,
            estimated_count=175,
            description="Quick grab-and-go commuters picking up morning coffee before 10:15 AM.",
            interests_json=json.dumps(["Express pickup", "Pre-orders", "Morning pastry"]),
            best_channel="Facebook",
            peak_time="8:15 AM – 10:15 AM",
        ),
    ]
    db.session.add_all(segments)

    offers = [
        Offer(
            business_id=business.id,
            title="Wednesday 3–6 PM Cold Brew BOGO",
            offer_type="BOGO",
            target_segment="Students near campus",
            discount_percent=50,
            description="Buy 1 Hazelnut Cold Brew and get the 2nd at 50% off every Wednesday between 3 PM and 6 PM.",
            promo_code="WEDBOGO",
            expected_impact="+26% slow-afternoon footfall",
            is_active=True,
        ),
        Offer(
            business_id=business.id,
            title="Friday Lunch Rush Combo",
            offer_type="Combo",
            target_segment="Weekday remote workers",
            discount_percent=17,
            description="Peri-Peri Paneer Panini + Hazelnut Cold Brew at ₹390 instead of ₹470 (12 PM – 3 PM).",
            promo_code="LUNCH17",
            expected_impact="+₹95 average bill value",
            is_active=True,
        ),
        Offer(
            business_id=business.id,
            title="First Walk-In Neighbor Deal",
            offer_type="First-Order Discount",
            target_segment="Morning office walkers",
            discount_percent=14,
            description="14% off first walk-in or WhatsApp pickup order over ₹249. Captures customer number for weekly updates.",
            promo_code="NAMASTE14",
            expected_impact="+29% WhatsApp list opt-ins",
            is_active=True,
        ),
        Offer(
            business_id=business.id,
            title="5th Cup On Us Stamp Card",
            offer_type="Loyalty",
            target_segment="Neighborhood families",
            discount_percent=20,
            description="Buy any 4 drinks or bakery boxes in 30 days and get the 5th item (up to ₹215) free.",
            promo_code="STAMP5",
            expected_impact="+33% 30-day repeat visits",
            is_active=True,
        ),
    ]
    db.session.add_all(offers)

    report = ImprovementReport(
        business_id=business.id,
        campaign_id=None,
        worked_summary="'Diwali weekend push' delivered ₹34,190 in revenue with WhatsApp driving 44% of conversions. Friday lunch rush posts also hit a healthy 6.2% CTR among nearby office workers.",
        didnt_work_summary="Facebook accounted for only 14% of clicks across all three campaigns, and Tuesday morning static graphics saw less than half the engagement of afternoon Reels.",
        suggestions_json=json.dumps(
            [
                {
                    "category": "Best Posting Time",
                    "priority": "High",
                    "title": "Send WhatsApp lunch promos at 11:15 AM sharp",
                    "action": "Office regulars decide lunch before 11:45 AM. Move your Friday combo broadcast 45 minutes earlier.",
                    "expected_lift": "+21% lunch clicks",
                },
                {
                    "category": "Weak Channel",
                    "priority": "High",
                    "title": "Shift Facebook effort into WhatsApp Status",
                    "action": "Facebook averaged 14% traffic share. Reuse those Brunch Box photos directly on WhatsApp Status with a 'Reply BOX' CTA.",
                    "expected_lift": "+24% weekend pre-orders",
                },
                {
                    "category": "Offer Tweak",
                    "priority": "Medium",
                    "title": "Add ₹249 floor on first-order 14% code",
                    "action": "Require a coffee + pastry pairing on NAMASTE14 so single croissant orders keep healthy margins.",
                    "expected_lift": "+15% net margin",
                },
                {
                    "category": "Content Angle",
                    "priority": "Medium",
                    "title": "Put street name & INR price in line one",
                    "action": "Start captions with '12th Main Indiranagar • ₹390 Lunch Combo' so local scrollers spot value immediately.",
                    "expected_lift": "+13% local CTR",
                },
            ]
        ),
        ai_mode="smart_fallback",
    )
    db.session.add(report)
    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return User.query.filter_by(email="demo@marketmate.ai").first()
    return user
