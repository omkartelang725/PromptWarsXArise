"""AI content generation routes."""

from __future__ import annotations

import json

from flask import Blueprint, g, jsonify, request

from extensions import db, limiter
from models import GeneratedContent
from routes.auth_utils import require_auth
from schemas import ContentGenerateSchema, parse_json_body
from services.ai_service import generate_content

content_bp = Blueprint("content", __name__, url_prefix="/api/content")


@content_bp.get("")
@require_auth
def list_content():
    """List generated content history for the current business with pagination."""
    page = max(1, request.args.get("page", 1, type=int))
    per_page = min(50, max(1, request.args.get("per_page", 15, type=int)))
    pagination = (
        GeneratedContent.query.filter_by(business_id=g.current_business.id)
        .order_by(GeneratedContent.created_at.desc())
        .paginate(page=page, per_page=per_page, error_out=False)
    )
    return jsonify(
        {
            "items": [item.to_dict() for item in pagination.items],
            "pagination": {
                "page": page,
                "per_page": per_page,
                "total": pagination.total,
                "pages": pagination.pages,
            },
        }
    )


@content_bp.post("/generate")
@require_auth
@limiter.limit("30 per minute")
def create_content():
    """Generate social captions, hashtags, and promo text via Gemini or local fallback."""
    payload, err = parse_json_body(ContentGenerateSchema)
    if err:
        return err

    product_name = payload.product_name
    if not product_name:
        if g.current_business.products:
            product_name = g.current_business.products[0].name
        else:
            return jsonify({"error": "Please provide or add a product first."}), 400

    tone = payload.tone or g.current_business.brand_tone

    result, ai_mode = generate_content(
        g.current_business,
        product_name=product_name,
        platform=payload.platform,
        tone=tone,
        variation_seed=payload.variation_seed,
    )

    record = GeneratedContent(
        business_id=g.current_business.id,
        product_name=product_name,
        platform=payload.platform,
        tone=tone,
        captions_json=json.dumps(result["captions"]),
        hashtags_json=json.dumps(result["hashtags"]),
        promo_text=result["promo_text"],
        ai_mode=ai_mode,
    )
    db.session.add(record)
    db.session.commit()

    return jsonify({"content": record.to_dict()}), 201
