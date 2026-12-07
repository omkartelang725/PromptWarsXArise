import json
from flask import Blueprint, request, jsonify, g
from extensions import db
from models import GeneratedContent
from routes.auth_utils import require_auth
from routes.rate_limit import rate_limit
from services.ai_service import generate_content

content_bp = Blueprint("content", __name__, url_prefix="/api/content")


@content_bp.get("")
@require_auth
def list_content():
    items = GeneratedContent.query.filter_by(
        business_id=g.current_business.id
    ).order_by(GeneratedContent.created_at.desc()).limit(15).all()
    return jsonify({"items": [item.to_dict() for item in items]})


@content_bp.post("/generate")
@require_auth
@rate_limit(max_calls=30, window_seconds=60)
def create_content():
    data = request.get_json(silent=True) or {}
    product_name = (data.get("product_name") or "").strip()
    platform = (data.get("platform") or "Instagram").strip()
    tone = (data.get("tone") or g.current_business.brand_tone).strip()

    try:
        variation_seed = int(data.get("variation_seed") or 0)
    except (ValueError, TypeError):
        return jsonify({"error": "variation_seed must be an integer."}), 400

    if not product_name:
        if g.current_business.products:
            product_name = g.current_business.products[0].name
        else:
            return jsonify({"error": "Please provide or add a product first."}), 400

    result, ai_mode = generate_content(
        g.current_business,
        product_name=product_name,
        platform=platform,
        tone=tone,
        variation_seed=variation_seed,
    )

    record = GeneratedContent(
        business_id=g.current_business.id,
        product_name=product_name,
        platform=platform,
        tone=tone,
        captions_json=json.dumps(result["captions"]),
        hashtags_json=json.dumps(result["hashtags"]),
        promo_text=result["promo_text"],
        ai_mode=ai_mode,
    )
    db.session.add(record)
    db.session.commit()

    return jsonify({"content": record.to_dict()}), 201
