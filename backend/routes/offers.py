"""Promotional offers and discounts routes."""

from __future__ import annotations

from flask import Blueprint, g, jsonify, request

from extensions import db, limiter
from models import CustomerSegment, Offer
from routes.auth_utils import require_auth
from schemas import OfferToggleSchema, parse_json_body
from services.ai_service import generate_offers

offers_bp = Blueprint("offers", __name__, url_prefix="/api/offers")


@offers_bp.get("")
@require_auth
def list_offers():
    """List promotional offers for the current business with pagination."""
    page = max(1, request.args.get("page", 1, type=int))
    per_page = min(50, max(1, request.args.get("per_page", 20, type=int)))
    pagination = (
        Offer.query.filter_by(business_id=g.current_business.id)
        .order_by(Offer.created_at.desc())
        .paginate(page=page, per_page=per_page, error_out=False)
    )
    return jsonify(
        {
            "offers": [o.to_dict() for o in pagination.items],
            "pagination": {
                "page": page,
                "per_page": per_page,
                "total": pagination.total,
                "pages": pagination.pages,
            },
        }
    )


@offers_bp.post("/generate")
@require_auth
@limiter.limit("20 per minute")
def regenerate_offers():
    """Recommend and persist promotional offers via Gemini or local fallback."""
    segments = CustomerSegment.query.filter_by(business_id=g.current_business.id).all()
    result, ai_mode = generate_offers(g.current_business, segments)

    Offer.query.filter_by(business_id=g.current_business.id).delete()
    created = []
    for o in result["offers"]:
        row = Offer(
            business_id=g.current_business.id,
            title=o["title"],
            offer_type=o["offer_type"],
            target_segment=o["target_segment"],
            discount_percent=o["discount_percent"],
            description=o["description"],
            promo_code=o["promo_code"],
            expected_impact=o["expected_impact"],
            is_active=True,
        )
        db.session.add(row)
        created.append(row)

    db.session.commit()
    return (
        jsonify(
            {
                "offers": [o.to_dict() for o in created],
                "ai_mode": ai_mode,
            }
        ),
        201,
    )


@offers_bp.patch("/<int:offer_id>")
@require_auth
def toggle_offer(offer_id: int):
    """Toggle an owned offer between active and paused."""
    offer = Offer.query.filter_by(id=offer_id, business_id=g.current_business.id).first()
    if not offer:
        return jsonify({"error": "Offer not found."}), 404

    payload, err = parse_json_body(OfferToggleSchema)
    if err:
        return err

    if payload.is_active is not None:
        offer.is_active = payload.is_active
    else:
        offer.is_active = not offer.is_active

    db.session.commit()
    return jsonify({"offer": offer.to_dict()})
