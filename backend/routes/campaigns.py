"""Campaign planner routes: suggest, save, list, update, and delete."""

from __future__ import annotations

import json

from flask import Blueprint, g, jsonify, request
from sqlalchemy.orm import joinedload

from extensions import db, limiter
from models import Campaign, CampaignAnalytics
from routes.auth_utils import require_auth
from schemas import (
    CampaignCreateSchema,
    CampaignSuggestSchema,
    CampaignUpdateSchema,
    parse_json_body,
)
from services.ai_service import suggest_campaign

campaigns_bp = Blueprint("campaigns", __name__, url_prefix="/api/campaigns")


@campaigns_bp.get("")
@require_auth
def list_campaigns():
    """List campaigns for the current business with eager-loaded analytics and pagination."""
    page = max(1, request.args.get("page", 1, type=int))
    per_page = min(50, max(1, request.args.get("per_page", 20, type=int)))
    pagination = (
        Campaign.query.options(joinedload(Campaign.analytics))
        .filter_by(business_id=g.current_business.id)
        .order_by(Campaign.created_at.desc())
        .paginate(page=page, per_page=per_page, error_out=False)
    )
    return jsonify(
        {
            "campaigns": [c.to_dict() for c in pagination.items],
            "pagination": {
                "page": page,
                "per_page": per_page,
                "total": pagination.total,
                "pages": pagination.pages,
            },
        }
    )


@campaigns_bp.post("/suggest")
@require_auth
@limiter.limit("25 per minute")
def suggest():
    """Generate a 7-day marketing campaign suggestion via Gemini or fallback."""
    payload, err = parse_json_body(CampaignSuggestSchema)
    if err:
        return err

    product_name = payload.product_name
    if not product_name:
        if g.current_business.products:
            product_name = g.current_business.products[0].name
        else:
            product_name = f"{g.current_business.name} Special"

    audience = payload.target_audience or g.current_business.target_audience

    suggestion, ai_mode = suggest_campaign(
        g.current_business,
        product_name=product_name,
        audience=audience,
        campaign_type=payload.campaign_type,
    )
    return jsonify(
        {
            "suggestion": {
                "title": suggestion["title"],
                "campaign_type": payload.campaign_type,
                "product_name": product_name,
                "target_audience": audience,
                "summary": suggestion["summary"],
                "plan": suggestion["plan"],
                "ai_mode": ai_mode,
            }
        }
    )


@campaigns_bp.post("")
@require_auth
def save_campaign():
    """Save a campaign and initialize baseline analytics."""
    payload, err = parse_json_body(CampaignCreateSchema)
    if err:
        return err

    audience = payload.target_audience or g.current_business.target_audience
    plan_dicts = [step.model_dump() for step in payload.plan]

    campaign = Campaign(
        business_id=g.current_business.id,
        title=payload.title,
        campaign_type=payload.campaign_type,
        product_name=payload.product_name,
        target_audience=audience,
        summary=payload.summary,
        status=payload.status,
        plan_json=json.dumps(plan_dicts),
    )
    db.session.add(campaign)
    db.session.flush()

    analytics = CampaignAnalytics(
        campaign_id=campaign.id,
        reach=1200,
        clicks=95,
        engagement=165,
        conversions=18,
        revenue=4500,
        channel_breakdown_json=json.dumps(
            [
                {"name": "Instagram", "value": 50},
                {"name": "WhatsApp", "value": 32},
                {"name": "Facebook", "value": 18},
            ]
        ),
        daily_trend_json=json.dumps(
            [
                {
                    "day": f"Day {i}",
                    "reach": 140 + i * 15,
                    "clicks": 10 + i * 2,
                    "revenue": 450 + i * 80,
                }
                for i in range(1, 8)
            ]
        ),
    )
    db.session.add(analytics)
    db.session.commit()
    return jsonify({"campaign": campaign.to_dict()}), 201


@campaigns_bp.patch("/<int:campaign_id>")
@require_auth
def update_campaign(campaign_id: int):
    """Update status, title, or plan of an owned campaign."""
    campaign = Campaign.query.filter_by(id=campaign_id, business_id=g.current_business.id).first()
    if not campaign:
        return jsonify({"error": "Campaign not found."}), 404

    payload, err = parse_json_body(CampaignUpdateSchema)
    if err:
        return err

    if payload.status is not None:
        campaign.status = payload.status
    if payload.title is not None:
        campaign.title = payload.title
    if payload.plan is not None:
        campaign.plan_json = json.dumps([step.model_dump() for step in payload.plan])

    db.session.commit()
    return jsonify({"campaign": campaign.to_dict()})


@campaigns_bp.delete("/<int:campaign_id>")
@require_auth
def delete_campaign(campaign_id: int):
    """Delete an owned campaign and its analytics."""
    campaign = Campaign.query.filter_by(id=campaign_id, business_id=g.current_business.id).first()
    if not campaign:
        return jsonify({"error": "Campaign not found."}), 404

    db.session.delete(campaign)
    db.session.commit()
    return jsonify({"deleted_id": campaign_id})
