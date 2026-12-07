import json
from flask import Blueprint, request, jsonify, g
from sqlalchemy.orm import joinedload
from extensions import db
from models import Campaign, CampaignAnalytics
from routes.auth_utils import require_auth
from routes.rate_limit import rate_limit
from services.ai_service import suggest_campaign

campaigns_bp = Blueprint("campaigns", __name__, url_prefix="/api/campaigns")


def _normalize_plan(plan):
    if not isinstance(plan, list):
        return None
    normalized = []
    for idx, step in enumerate(plan[:14], start=1):
        if not isinstance(step, dict):
            return None
        normalized.append({
            "day": int(step.get("day", idx)),
            "channel": str(step.get("channel", "Instagram")).strip() or "Instagram",
            "post_idea": str(step.get("post_idea", "")).strip(),
            "timing": str(step.get("timing", "6:00 PM")).strip() or "6:00 PM",
        })
    return normalized


@campaigns_bp.get("")
@require_auth
def list_campaigns():
    campaigns = (
        Campaign.query.options(joinedload(Campaign.analytics))
        .filter_by(business_id=g.current_business.id)
        .order_by(Campaign.created_at.desc())
        .all()
    )
    return jsonify({"campaigns": [c.to_dict() for c in campaigns]})


@campaigns_bp.post("/suggest")
@require_auth
@rate_limit(max_calls=25, window_seconds=60)
def suggest():
    data = request.get_json(silent=True) or {}
    product_name = (data.get("product_name") or "").strip()
    audience = (data.get("target_audience") or g.current_business.target_audience).strip()
    campaign_type = (data.get("campaign_type") or "launch").strip()

    if not product_name:
        if g.current_business.products:
            product_name = g.current_business.products[0].name
        else:
            product_name = g.current_business.name + " Special"

    suggestion, ai_mode = suggest_campaign(
        g.current_business,
        product_name=product_name,
        audience=audience,
        campaign_type=campaign_type,
    )
    return jsonify({
        "suggestion": {
            "title": suggestion["title"],
            "campaign_type": campaign_type,
            "product_name": product_name,
            "target_audience": audience,
            "summary": suggestion["summary"],
            "plan": suggestion["plan"],
            "ai_mode": ai_mode,
        }
    })


@campaigns_bp.post("")
@require_auth
def save_campaign():
    data = request.get_json(silent=True) or {}
    title = (data.get("title") or "").strip()
    product_name = (data.get("product_name") or "").strip()
    audience = (data.get("target_audience") or g.current_business.target_audience).strip()
    campaign_type = (data.get("campaign_type") or "launch").strip()
    summary = (data.get("summary") or "").strip()
    status = (data.get("status") or "Active").strip()

    if status not in ("Active", "Draft", "Completed"):
        status = "Active"

    if not title or not product_name:
        return jsonify({"error": "Campaign title and product name are required."}), 400

    try:
        plan = _normalize_plan(data.get("plan") if "plan" in data else [])
    except (ValueError, TypeError):
        plan = None
    if plan is None:
        return jsonify({"error": "Campaign plan must be a list of daily steps."}), 400

    campaign = Campaign(
        business_id=g.current_business.id,
        title=title,
        campaign_type=campaign_type,
        product_name=product_name,
        target_audience=audience,
        summary=summary,
        status=status,
        plan_json=json.dumps(plan),
    )
    db.session.add(campaign)
    db.session.flush()

    # Initialize baseline analytics row so newly saved campaigns immediately appear in Analytics
    analytics = CampaignAnalytics(
        campaign_id=campaign.id,
        reach=1200,
        clicks=95,
        engagement=165,
        conversions=18,
        revenue=4500,
        channel_breakdown_json=json.dumps([
            {"name": "Instagram", "value": 50},
            {"name": "WhatsApp", "value": 32},
            {"name": "Facebook", "value": 18},
        ]),
        daily_trend_json=json.dumps([
            {"day": f"Day {i}", "reach": 140 + i * 15, "clicks": 10 + i * 2, "revenue": 450 + i * 80}
            for i in range(1, 8)
        ]),
    )
    db.session.add(analytics)
    db.session.commit()
    return jsonify({"campaign": campaign.to_dict()}), 201


@campaigns_bp.patch("/<int:campaign_id>")
@require_auth
def update_campaign(campaign_id):
    campaign = Campaign.query.filter_by(id=campaign_id, business_id=g.current_business.id).first()
    if not campaign:
        return jsonify({"error": "Campaign not found."}), 404

    data = request.get_json(silent=True) or {}
    if "status" in data and data["status"] in ("Active", "Draft", "Completed"):
        campaign.status = data["status"]
    if "title" in data and data["title"].strip():
        campaign.title = data["title"].strip()
    if "plan" in data:
        try:
            plan = _normalize_plan(data["plan"])
        except (ValueError, TypeError):
            plan = None
        if plan is None:
            return jsonify({"error": "Campaign plan must be a list of daily steps."}), 400
        campaign.plan_json = json.dumps(plan)

    db.session.commit()
    return jsonify({"campaign": campaign.to_dict()})


@campaigns_bp.delete("/<int:campaign_id>")
@require_auth
def delete_campaign(campaign_id):
    campaign = Campaign.query.filter_by(id=campaign_id, business_id=g.current_business.id).first()
    if not campaign:
        return jsonify({"error": "Campaign not found."}), 404

    db.session.delete(campaign)
    db.session.commit()
    return jsonify({"deleted_id": campaign_id})
