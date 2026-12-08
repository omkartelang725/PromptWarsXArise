"""Analytics dashboard and AI improvement suggestions routes."""

from __future__ import annotations

import json

from flask import Blueprint, g, jsonify, request
from sqlalchemy.orm import joinedload

from extensions import db, limiter
from models import Campaign, CampaignAnalytics, ImprovementReport
from routes.auth_utils import require_auth
from schemas import AnalyticsUpdateSchema, InsightsCreateSchema, parse_json_body
from services.ai_service import generate_improvement_insights

analytics_bp = Blueprint("analytics", __name__, url_prefix="/api/analytics")


@analytics_bp.get("")
@require_auth
def get_analytics():
    """Return aggregated marketing performance analytics for the current business."""
    campaigns = (
        Campaign.query.options(joinedload(Campaign.analytics))
        .filter_by(business_id=g.current_business.id)
        .order_by(Campaign.created_at.desc())
        .all()
    )

    items = []
    totals: dict[str, float | int] = {
        "reach": 0,
        "clicks": 0,
        "engagement": 0,
        "conversions": 0,
        "revenue": 0.0,
    }
    channel_totals: dict[str, float] = {}
    daily_map: dict[str, dict[str, int | str]] = {}

    for c in campaigns:
        a = c.analytics
        if not a:
            continue
        ad = a.to_dict()
        ad["campaign_title"] = c.title
        ad["campaign_type"] = c.campaign_type
        ad["status"] = c.status
        ad["product_name"] = c.product_name
        items.append(ad)

        totals["reach"] += a.reach
        totals["clicks"] += a.clicks
        totals["engagement"] += a.engagement
        totals["conversions"] += a.conversions
        totals["revenue"] += a.revenue

        for ch in ad["channel_breakdown"]:
            name = ch.get("name", "Other")
            channel_totals[name] = channel_totals.get(name, 0) + ch.get("value", 0)

        for d in ad["daily_trend"]:
            day = d.get("day", "Day")
            if day not in daily_map:
                daily_map[day] = {"day": day, "reach": 0, "clicks": 0, "revenue": 0}
            daily_map[day]["reach"] = int(daily_map[day]["reach"]) + int(d.get("reach", 0))
            daily_map[day]["clicks"] = int(daily_map[day]["clicks"]) + int(d.get("clicks", 0))
            daily_map[day]["revenue"] = int(daily_map[day]["revenue"]) + int(d.get("revenue", 0))

    count = len(items)
    totals["engagement_rate"] = (
        round((float(totals["engagement"]) / float(totals["reach"])) * 100, 1)
        if totals["reach"]
        else 0.0
    )
    totals["ctr"] = (
        round((float(totals["clicks"]) / float(totals["reach"])) * 100, 1)
        if totals["reach"]
        else 0.0
    )

    channel_share = [
        {"name": k, "value": round(v / count, 1) if count else v} for k, v in channel_totals.items()
    ]

    return jsonify(
        {
            "summary": totals,
            "campaigns": items,
            "channel_share": channel_share,
            "daily_trend": list(daily_map.values()),
        }
    )


@analytics_bp.put("/<int:campaign_id>")
@require_auth
def update_campaign_analytics(campaign_id: int):
    """Update performance metrics for an owned campaign."""
    campaign = Campaign.query.filter_by(id=campaign_id, business_id=g.current_business.id).first()
    if not campaign:
        return jsonify({"error": "Campaign not found."}), 404

    payload, err = parse_json_body(AnalyticsUpdateSchema)
    if err:
        return err

    analytics = campaign.analytics
    if not analytics:
        analytics = CampaignAnalytics(campaign_id=campaign.id)
        db.session.add(analytics)

    if payload.reach is not None:
        analytics.reach = payload.reach
    if payload.clicks is not None:
        analytics.clicks = payload.clicks
    if payload.engagement is not None:
        analytics.engagement = payload.engagement
    if payload.conversions is not None:
        analytics.conversions = payload.conversions
    if payload.revenue is not None:
        analytics.revenue = payload.revenue

    if analytics.reach > 0:
        weights = [0.10, 0.12, 0.13, 0.16, 0.15, 0.18, 0.16]
        analytics.daily_trend_json = json.dumps(
            [
                {
                    "day": f"Day {i + 1}",
                    "reach": int(round(analytics.reach * w)),
                    "clicks": int(round(analytics.clicks * w)),
                    "revenue": int(round(analytics.revenue * w)),
                }
                for i, w in enumerate(weights)
            ]
        )

    db.session.commit()
    res = analytics.to_dict()
    res["campaign_title"] = campaign.title
    return jsonify({"analytics": res})


@analytics_bp.get("/insights")
@require_auth
def get_insights():
    """Fetch the latest improvement report for the business or a specific campaign."""
    campaign_id = request.args.get("campaign_id", type=int)
    query = ImprovementReport.query.filter_by(business_id=g.current_business.id)
    if campaign_id:
        report = (
            query.filter_by(campaign_id=campaign_id)
            .order_by(ImprovementReport.created_at.desc())
            .first()
        )
    else:
        report = (
            query.filter_by(campaign_id=None).order_by(ImprovementReport.created_at.desc()).first()
        )

    return jsonify({"report": report.to_dict() if report else None})


@analytics_bp.post("/insights")
@require_auth
@limiter.limit("25 per minute")
def create_insights():
    """Generate and persist AI improvement suggestions from campaign results."""
    payload, err = parse_json_body(InsightsCreateSchema)
    if err:
        return err

    campaigns = (
        Campaign.query.options(joinedload(Campaign.analytics))
        .filter_by(business_id=g.current_business.id)
        .all()
    )
    selected = None
    if payload.campaign_id is not None:
        selected = next((c for c in campaigns if c.id == payload.campaign_id), None)
        if not selected:
            return jsonify({"error": "Campaign not found."}), 404

    result, ai_mode = generate_improvement_insights(
        g.current_business,
        campaigns_with_analytics=campaigns,
        selected_campaign=selected,
    )

    report = ImprovementReport(
        business_id=g.current_business.id,
        campaign_id=selected.id if selected else None,
        worked_summary=result["worked_summary"],
        didnt_work_summary=result["didnt_work_summary"],
        suggestions_json=json.dumps(result["suggestions"]),
        ai_mode=ai_mode,
    )
    db.session.add(report)
    db.session.commit()
    return jsonify({"report": report.to_dict()}), 201
