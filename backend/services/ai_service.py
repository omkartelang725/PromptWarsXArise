import json
import re
import urllib.request
import urllib.error
from flask import current_app


def _extract_json(text: str):
    """Parse JSON from Gemini response, stripping optional markdown code fences."""
    cleaned = text.strip()
    cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
    cleaned = re.sub(r"\s*```$", "", cleaned)
    return json.loads(cleaned)


def _call_gemini(prompt: str, required_keys=None):
    """Call Gemini API and return parsed JSON dict, or None on missing key / error."""
    api_key = current_app.config.get("GEMINI_API_KEY", "").strip()
    model = current_app.config.get("GEMINI_MODEL", "gemini-2.5-flash").strip()
    if not api_key:
        return None

    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "temperature": 0.75,
            "responseMimeType": "application/json",
        },
    }
    try:
        req = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "Content-Type": "application/json",
                "x-goog-api-key": api_key,
            },
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=18) as resp:
            if resp.status != 200:
                current_app.logger.warning("Gemini returned HTTP %s; falling back", resp.status)
                return None
            data = json.loads(resp.read().decode("utf-8"))
        candidates = data.get("candidates", [])
        if not candidates:
            current_app.logger.warning("Gemini returned no candidates; falling back")
            return None
        text = candidates[0]["content"]["parts"][0]["text"]
        parsed = _extract_json(text)
        if required_keys and not all(k in parsed for k in required_keys):
            current_app.logger.warning("Gemini JSON missing expected keys; falling back")
            return None
        return parsed
    except (urllib.error.URLError, json.JSONDecodeError, KeyError, IndexError, TimeoutError, ValueError) as exc:
        current_app.logger.warning("Gemini call failed (%s); using smart fallback", exc)
        return None


def _business_context(business):
    products_str = ", ".join(
        [f"{p.name} (₹{int(p.price)})" for p in business.products]
    ) or "Signature Products"
    return (
        f"Business Name: {business.name}\n"
        f"Type: {business.business_type}\n"
        f"Location: {business.location}\n"
        f"Target Audience: {business.target_audience}\n"
        f"Brand Tone: {business.brand_tone}\n"
        f"Products/Services: {products_str}"
    )


def generate_content(business, product_name: str, platform: str, tone: str, variation_seed: int = 0):
    prompt = f"""You are MarketMate AI, a practical marketing assistant for small local businesses.
Generate social marketing content in JSON format with exact keys:
- "captions": array of 3 distinct, ready-to-post captions tailored to {platform}
- "hashtags": array of 8 relevant local & niche hashtags (including # prefix)
- "promo_text": a short punchy 1-2 sentence promo message with a clear call-to-action

Context:
{_business_context(business)}
Selected Product: {product_name}
Platform: {platform}
Requested Tone: {tone}
Variation Hint: #{variation_seed + 1}

Keep it authentic, practical, and suited for a small business in {business.location}."""

    ai_result = _call_gemini(prompt, required_keys=["captions", "hashtags", "promo_text"])
    if ai_result and isinstance(ai_result.get("captions"), list) and len(ai_result["captions"]) >= 3:
        return {
            "captions": [str(c) for c in ai_result["captions"][:3]],
            "hashtags": [str(h) if str(h).startswith("#") else f"#{h}" for h in ai_result.get("hashtags", [])[:10]],
            "promo_text": str(ai_result["promo_text"]),
        }, "gemini"

    loc_tag = re.sub(r"[^a-zA-Z0-9]", "", business.location.split(",")[0]) or "Local"
    biz_tag = re.sub(r"[^a-zA-Z0-9]", "", business.name) or "SmallBusiness"
    prod_tag = re.sub(r"[^a-zA-Z0-9]", "", product_name) or "Special"

    tone_openers = {
        "Warm & Friendly": [
            f"Nothing beats sharing {product_name} with our favorite neighborhood crowd at {business.name}! Drop by {business.location} today and treat yourself.",
            f"Made fresh with love for {business.target_audience.split(',')[0].strip().lower()}! Our {product_name} is waiting for you at {business.name}.",
            f"Your daily pick-me-up just got better. Swing by {business.name} in {business.location} and ask for our signature {product_name}!",
        ],
        "Witty & Playful": [
            f"Adulting is hard. Ordering {product_name} from {business.name} is easy. Prioritise wisely today!",
            f"Warning: One taste of our {product_name} at {business.name} may cause spontaneous happy dances in {business.location}.",
            f"We asked our regulars what happiness looks like—9 out of 10 pointed straight at {product_name}. Come find out why!",
        ],
        "Premium & Minimal": [
            f"Crafted with intention. Experience {product_name}—curated for discerning tastes at {business.name}, {business.location}.",
            f"Small batches, refined flavor. Discover {product_name} at {business.name} today.",
            f"Elevate your everyday routine with {product_name}, thoughtfully prepared at {business.name}.",
        ],
        "Bold & Energetic": [
            f"STOP scrolling! Your next obsession—{product_name}—is fresh and ready RIGHT NOW at {business.name}!",
            f"Big flavor, zero compromises. Grab {product_name} today at {business.location} before today's batch sells out!",
            f"Ready to level up your day? Tag your crew and pull up to {business.name} for {product_name}!",
        ],
    }
    base_captions = tone_openers.get(tone, tone_openers["Warm & Friendly"])
    if variation_seed % 2 == 1:
        base_captions = list(reversed(base_captions))

    if platform == "WhatsApp":
        captions = [
            f"Hi neighbor, {base_captions[0]} Reply ORDER and we will keep it ready for pickup.",
            f"Fresh at {business.name}: {product_name}. {base_captions[1]} Message us to reserve yours.",
            f"Quick update from {business.name} ({business.location}): {base_captions[2]} Show this message at the counter.",
        ]
        promo_text = f"Craving {product_name}? Visit {business.name} in {business.location} today or reply here for priority pickup."
    elif platform == "Facebook":
        captions = [
            f"{base_captions[0]}\n\nFind us at {business.location}. Tell us in the comments who you are bringing along.",
            f"Local favorite on our counter today: {product_name}. {base_captions[1]}",
            f"{base_captions[2]} Open today and ready to serve our neighborhood.",
        ]
        promo_text = f"Visit {business.name} in {business.location} this week for {product_name}. Mention this post at checkout for a loyalty stamp."
    else:
        captions = [
            f"{base_captions[0]}\nTag someone who needs {product_name} today.",
            f"Fresh batch of {product_name} just hit the counter at {business.name}. {base_captions[1]}",
            f"Small shop, fresh ingredients, unforgettable {product_name}. {base_captions[2]}",
        ]
        promo_text = f"Walk into {business.name} ({business.location}) today—ask for {product_name} and mention LOCAL10 for 10% off."

    hashtags = [
        f"#{biz_tag}",
        f"#{prod_tag}",
        f"#{loc_tag}Eats" if "caf" in business.business_type.lower() or "bak" in business.business_type.lower() else f"#{loc_tag}Local",
        "#SupportLocal",
        "#SmallBusinessLove",
        f"#{loc_tag}Life",
        "#ShopLocalIndia",
        "#DailySpecial",
    ]
    return {"captions": captions, "hashtags": hashtags, "promo_text": promo_text}, "smart_fallback"


def suggest_campaign(business, product_name: str, audience: str, campaign_type: str):
    prompt = f"""You are MarketMate AI. Create a practical 7-day local marketing campaign in JSON format.
Exact JSON schema:
{{
  "title": "catchy campaign name",
  "summary": "2 sentence overview of strategy",
  "plan": [
    {{
      "day": 1,
      "channel": "Instagram | WhatsApp | Facebook | In-Store",
      "post_idea": "specific actionable post or activity",
      "timing": "e.g., 6:30 PM"
    }}
  ]
}}
Provide exactly 7 items in "plan" for days 1 to 7.

Context:
{_business_context(business)}
Featured Product: {product_name}
Target Audience: {audience}
Campaign Type: {campaign_type} (festival / launch / loyalty / clearance)"""

    ai_result = _call_gemini(prompt, required_keys=["title", "summary", "plan"])
    if ai_result and isinstance(ai_result.get("plan"), list) and len(ai_result["plan"]) >= 7:
        plan = []
        for idx, item in enumerate(ai_result["plan"][:7], start=1):
            plan.append({
                "day": int(item.get("day", idx)),
                "channel": str(item.get("channel", "Instagram")),
                "post_idea": str(item.get("post_idea", "")),
                "timing": str(item.get("timing", "6:00 PM")),
            })
        return {
            "title": str(ai_result["title"]),
            "summary": str(ai_result["summary"]),
            "plan": plan,
        }, "gemini"

    type_labels = {
        "festival": ("Festive Rush", "Leverage seasonal warmth, group combos, and limited-edition festive packaging to drive footfall and word-of-mouth."),
        "launch": ("Spotlight Launch", "Build curiosity for the first 3 days, launch with an early-bird perk mid-week, and amplify customer reactions over the weekend."),
        "loyalty": ("VIP Regulars Week", "Reward repeat visitors with double stamps, referral bonuses, and personal WhatsApp thank-you notes."),
        "clearance": ("Weekend Stock-Out", "Create healthy urgency with flash bundle pricing and last-chance WhatsApp alerts for local regulars."),
    }
    label, summary_suffix = type_labels.get(campaign_type.lower(), type_labels["launch"])
    title = f"{product_name} — {label} at {business.name}"
    summary = f"Designed for {audience} in {business.location}. {summary_suffix}"

    plan = [
        {"day": 1, "channel": "Instagram", "post_idea": f"Teaser Reel/Story showing behind-the-scenes prep of {product_name} with a countdown sticker.", "timing": "5:30 PM"},
        {"day": 2, "channel": "WhatsApp", "post_idea": f"Broadcast VIP early-access message to past customers highlighting {product_name} for {audience}.", "timing": "11:00 AM"},
        {"day": 3, "channel": "Facebook", "post_idea": f"Community spotlight post explaining why {product_name} fits {audience}'s daily routine + invite comments.", "timing": "1:00 PM"},
        {"day": 4, "channel": "Instagram", "post_idea": f"Launch the '{campaign_type.title()} Special' offer graphic with clear price & walk-in CTA.", "timing": "6:30 PM"},
        {"day": 5, "channel": "In-Store", "post_idea": f"Place counter QR standee encouraging buyers of {product_name} to tag @{business.name.replace(' ', '').lower()} for a bonus treat.", "timing": "All Day"},
        {"day": 6, "channel": "WhatsApp", "post_idea": f"Weekend reminder status & direct message to regulars: 'Bring a friend for {product_name} this weekend!'", "timing": "10:30 AM"},
        {"day": 7, "channel": "Instagram", "post_idea": "Repost happy customer photos/reviews & announce final hours of the campaign.", "timing": "7:00 PM"},
    ]
    return {"title": title, "summary": summary, "plan": plan}, "smart_fallback"


def generate_segments(business):
    prompt = f"""You are MarketMate AI. Identify 4 realistic local customer segments for this small business.
Return JSON with key "segments" containing 4 objects, whose "size_percent" values sum to 100:
{{
  "segments": [
    {{
      "name": "Segment Name",
      "size_percent": 35,
      "estimated_count": 420,
      "description": "1-2 sentence profile",
      "interests": ["tag1", "tag2", "tag3"],
      "best_channel": "Instagram | WhatsApp | Facebook | Google Maps",
      "peak_time": "e.g., 4 PM - 7 PM"
    }}
  ]
}}

Business Context:
{_business_context(business)}"""

    ai_result = _call_gemini(prompt, required_keys=["segments"])
    if ai_result and isinstance(ai_result.get("segments"), list) and len(ai_result["segments"]) >= 3:
        segments = []
        for s in ai_result["segments"][:5]:
            segments.append({
                "name": str(s.get("name", "Local Customers")),
                "size_percent": int(s.get("size_percent", 25)),
                "estimated_count": int(s.get("estimated_count", 200)),
                "description": str(s.get("description", "")),
                "interests": [str(i) for i in s.get("interests", [])[:4]],
                "best_channel": str(s.get("best_channel", "Instagram")),
                "peak_time": str(s.get("peak_time", "5 PM - 8 PM")),
            })
        return {"segments": segments}, "gemini"

    btype = business.business_type.lower()
    if "caf" in btype or "bak" in btype or "food" in btype or "rest" in btype:
        segments = [
            {
                "name": "College Students & Gen-Z",
                "size_percent": 35,
                "estimated_count": 490,
                "description": f"Price-conscious hangout groups near {business.location} looking for aesthetic vibes, fast Wi-Fi, and shareable combos.",
                "interests": ["Aesthetic reels", "Student combos", "Evening hangouts"],
                "best_channel": "Instagram",
                "peak_time": "4 PM - 8 PM",
            },
            {
                "name": "Remote Workers & Freelancers",
                "size_percent": 25,
                "estimated_count": 350,
                "description": "Solo weekday regulars who stay 2-3 hours and appreciate consistent quality, quiet seating, and loyalty perks.",
                "interests": ["Afternoon focus", "Loyalty cards", "Quick snacks"],
                "best_channel": "WhatsApp",
                "peak_time": "11 AM - 4 PM",
            },
            {
                "name": "Neighborhood Families",
                "size_percent": 25,
                "estimated_count": 350,
                "description": f"Weekend and evening visitors from {business.location} buying family packs, gifting boxes, and trusted classics.",
                "interests": ["Weekend outings", "Family value packs", "Festive specials"],
                "best_channel": "WhatsApp",
                "peak_time": "6 PM - 9 PM",
            },
            {
                "name": "Morning Walkers & Office Commuters",
                "size_percent": 15,
                "estimated_count": 210,
                "description": "Grab-and-go customers who value speed, subscription passes, and morning freshness before work.",
                "interests": ["Quick pickup", "Morning combos", "Pre-order via WhatsApp"],
                "best_channel": "Facebook",
                "peak_time": "8 AM - 10:30 AM",
            },
        ]
    else:
        segments = [
            {
                "name": "Neighborhood Regulars",
                "size_percent": 38,
                "estimated_count": 520,
                "description": f"Repeat shoppers living within 3 km of {business.location} who trust personal recommendations and WhatsApp updates.",
                "interests": ["New arrivals", "Loyalty rewards", "Fast pickup"],
                "best_channel": "WhatsApp",
                "peak_time": "5 PM - 8 PM",
            },
            {
                "name": "Young Trendsetters",
                "size_percent": 28,
                "estimated_count": 380,
                "description": "Social-first shoppers discovering products through short-form reels and limited-edition drops.",
                "interests": ["Instagram Reels", "Bundle deals", "Trending picks"],
                "best_channel": "Instagram",
                "peak_time": "6 PM - 9 PM",
            },
            {
                "name": "Weekend Family Shoppers",
                "size_percent": 22,
                "estimated_count": 300,
                "description": "Value-oriented households shopping together on Saturday and Sunday for festive and monthly needs.",
                "interests": ["Combo savings", "Festival offers", "Quality guarantee"],
                "best_channel": "Facebook",
                "peak_time": "11 AM - 2 PM",
            },
            {
                "name": "First-Time Walk-ins",
                "size_percent": 12,
                "estimated_count": 165,
                "description": "Passersby and local explorers converting via storefront signage, Google Maps, and welcome discounts.",
                "interests": ["First-order discount", "Best-sellers", "Easy trial"],
                "best_channel": "Instagram",
                "peak_time": "4 PM - 7 PM",
            },
        ]
    return {"segments": segments}, "smart_fallback"


def generate_offers(business, segments):
    seg_names = [s.name for s in segments] or ["Students", "Families", "Regulars"]
    prompt = f"""You are MarketMate AI. Recommend 4 high-converting promotional offers for this small business.
Include these offer types: BOGO, Combo, First-Order Discount, Loyalty.
Return JSON with key "offers":
{{
  "offers": [
    {{
      "title": "Offer Name",
      "offer_type": "BOGO | Combo | First-Order Discount | Loyalty",
      "target_segment": "segment name",
      "discount_percent": 20,
      "description": "clear offer mechanics and terms",
      "promo_code": "SHORTCODE",
      "expected_impact": "quantified impact e.g. +24% afternoon footfall"
    }}
  ]
}}

Context:
{_business_context(business)}
Known Customer Segments: {', '.join(seg_names)}"""

    ai_result = _call_gemini(prompt, required_keys=["offers"])
    if ai_result and isinstance(ai_result.get("offers"), list) and len(ai_result["offers"]) >= 3:
        offers = []
        for o in ai_result["offers"][:5]:
            offers.append({
                "title": str(o.get("title", "Special Offer")),
                "offer_type": str(o.get("offer_type", "Combo")),
                "target_segment": str(o.get("target_segment", seg_names[0])),
                "discount_percent": int(o.get("discount_percent", 15)),
                "description": str(o.get("description", "")),
                "promo_code": str(o.get("promo_code", "LOCAL15")).upper()[:16],
                "expected_impact": str(o.get("expected_impact", "+20% conversions")),
            })
        return {"offers": offers}, "gemini"

    top_product = business.products[0].name if business.products else "Signature Item"
    second_product = business.products[1].name if len(business.products) > 1 else "Add-on Special"

    offers = [
        {
            "title": f"Mid-Week {top_product} BOGO Hour",
            "offer_type": "BOGO",
            "target_segment": seg_names[0],
            "discount_percent": 50,
            "description": f"Buy 1 {top_product}, get the 2nd at 50% off (or 2-for-1 on select small sizes) every Wednesday 3-6 PM to fill slow afternoon hours.",
            "promo_code": "WEDBOGO",
            "expected_impact": "+28% slow-hour footfall & high Instagram Story tags",
        },
        {
            "title": f"Power Duo: {top_product} + {second_product}",
            "offer_type": "Combo",
            "target_segment": seg_names[1] if len(seg_names) > 1 else seg_names[0],
            "discount_percent": 18,
            "description": f"Bundle {top_product} and {second_product} together at an 18% combo saving to boost average order value.",
            "promo_code": "DUO18",
            "expected_impact": "+22% average bill value (AOV)",
        },
        {
            "title": "Welcome Neighbor First-Order Perk",
            "offer_type": "First-Order Discount",
            "target_segment": seg_names[-1],
            "discount_percent": 15,
            "description": f"15% off on first visit or first WhatsApp order over ₹299 at {business.name}. Captures customer phone for repeat broadcasts.",
            "promo_code": "HELLO15",
            "expected_impact": "+31% new-to-WhatsApp list signups",
        },
        {
            "title": "5-Visit VIP Stamp Card",
            "offer_type": "Loyalty",
            "target_segment": seg_names[2] if len(seg_names) > 2 else seg_names[0],
            "discount_percent": 20,
            "description": f"Buy any 4 times this month and get your 5th {top_product} free (effective ~20% reward) to lock in repeat neighborhood visits.",
            "promo_code": "VIP5FREE",
            "expected_impact": "+35% 30-day repeat customer retention",
        },
    ]
    return {"offers": offers}, "smart_fallback"


def generate_improvement_insights(business, campaigns_with_analytics, selected_campaign=None):
    target_list = [selected_campaign] if selected_campaign else campaigns_with_analytics
    perf_lines = []
    for c in target_list:
        a = c.analytics
        if a:
            ctr = round((a.clicks / a.reach) * 100, 1) if a.reach else 0
            cvr = round((a.conversions / a.clicks) * 100, 1) if a.clicks else 0
            perf_lines.append(
                f"- Campaign '{c.title}' ({c.campaign_type}, product: {c.product_name}): "
                f"Reach={a.reach}, Clicks={a.clicks} (CTR {ctr}%), Engagement={a.engagement}, "
                f"Conversions={a.conversions} (CVR {cvr}%), Revenue=₹{int(a.revenue)}"
            )

    prompt = f"""You are MarketMate AI, analyzing campaign performance for a small business.
Return JSON with exact keys:
- "worked_summary": 2 sentences on what worked best based on the numbers
- "didnt_work_summary": 2 sentences on underperforming channels/metrics and bottlenecks
- "suggestions": array of 4 actionable recommendations, each with:
  - "category": "Best Posting Time | Weak Channel | Offer Tweak | Content Angle"
  - "priority": "High | Medium"
  - "title": short crisp headline
  - "action": concrete step the owner can take this week
  - "expected_lift": e.g. "+15% clicks"

Business:
{_business_context(business)}

Performance Data:
{chr(10).join(perf_lines) or 'No analytics data yet.'}"""

    ai_result = _call_gemini(
        prompt,
        required_keys=["worked_summary", "didnt_work_summary", "suggestions"],
    )
    if ai_result and isinstance(ai_result.get("suggestions"), list) and len(ai_result["suggestions"]) >= 3:
        suggestions = []
        for s in ai_result["suggestions"][:5]:
            suggestions.append({
                "category": str(s.get("category", "Optimization")),
                "priority": str(s.get("priority", "High")),
                "title": str(s.get("title", "Improve Campaign")),
                "action": str(s.get("action", "")),
                "expected_lift": str(s.get("expected_lift", "+15% lift")),
            })
        return {
            "worked_summary": str(ai_result["worked_summary"]),
            "didnt_work_summary": str(ai_result["didnt_work_summary"]),
            "suggestions": suggestions,
        }, "gemini"

    total_reach = sum(c.analytics.reach for c in target_list if c.analytics)
    total_clicks = sum(c.analytics.clicks for c in target_list if c.analytics)
    total_conv = sum(c.analytics.conversions for c in target_list if c.analytics)
    total_rev = sum(c.analytics.revenue for c in target_list if c.analytics)

    avg_ctr = round((total_clicks / total_reach) * 100, 1) if total_reach else 0
    avg_cvr = round((total_conv / total_clicks) * 100, 1) if total_clicks else 0

    best_c = max(target_list, key=lambda c: c.analytics.revenue if c.analytics else 0, default=None)
    best_name = best_c.title if best_c else "your top campaign"

    weak_channel = "Facebook"
    strong_channel = "Instagram"
    if best_c and best_c.analytics and best_c.analytics.channel_breakdown_json:
        try:
            channels = json.loads(best_c.analytics.channel_breakdown_json)
            if channels:
                strong_channel = max(channels, key=lambda x: x.get("value", 0)).get("name", "Instagram")
                weak_channel = min(channels, key=lambda x: x.get("value", 0)).get("name", "Facebook")
        except Exception:
            pass

    worked_summary = (
        f"'{best_name}' led revenue generation (₹{int(total_rev):,} total across selected data) with {strong_channel} driving the highest discovery. "
        f"Your overall click-to-conversion rate is {avg_cvr}%, showing that customers who click your offer are ready to buy."
    )
    if avg_ctr < 6.5:
        didnt_work_summary = (
            f"Average CTR is {avg_ctr}%, meaning posts are getting views ({total_reach:,} reach) without enough urgency to tap through. "
            f"{weak_channel} contributed the smallest share of traffic and needs stronger local hooks."
        )
    else:
        didnt_work_summary = (
            f"While CTR is healthy at {avg_ctr}%, {weak_channel} lagged behind {strong_channel} in driving conversions. "
            f"Mid-day static posts saw softer engagement compared to evening reel/story reminders."
        )

    suggestions = [
        {
            "category": "Best Posting Time",
            "priority": "High",
            "title": "Shift promos to 5:30 PM – 8:00 PM local peak",
            "action": f"Schedule your {strong_channel} stories and WhatsApp broadcasts 45 minutes before evening commute/hangout hours in {business.location}.",
            "expected_lift": "+22% engagement",
        },
        {
            "category": "Weak Channel",
            "priority": "High",
            "title": f"Revamp {weak_channel} with short customer proof",
            "action": f"Replace generic product graphics on {weak_channel} with a 15-second customer reaction clip or clear 'Show this post for 15% off' coupon.",
            "expected_lift": "+18% channel clicks",
        },
        {
            "category": "Offer Tweak",
            "priority": "Medium",
            "title": "Add a 48-hour urgency cap + minimum order threshold",
            "action": f"Turn open-ended discounts into a weekend flash combo (e.g., 'Valid Fri–Sun on orders ₹299+') to lift conversion rate from {avg_cvr}%.",
            "expected_lift": "+15% conversions",
        },
        {
            "category": "Content Angle",
            "priority": "Medium",
            "title": "Lead with local landmarks & price transparency",
            "action": f"Put price + neighborhood name ('{business.location.split(',')[0]}') in the first 3 words of captions so locals stop scrolling.",
            "expected_lift": "+14% local CTR",
        },
    ]

    return {
        "worked_summary": worked_summary,
        "didnt_work_summary": didnt_work_summary,
        "suggestions": suggestions,
    }, "smart_fallback"
