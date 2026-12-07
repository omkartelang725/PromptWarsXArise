from flask import Blueprint, request, jsonify, g
from extensions import db
from models import Offer, CustomerSegment
from routes.auth_utils import require_auth
from routes.rate_limit import rate_limit
from services.ai_service import generate_offers

offers_bp = Blueprint("offers", __name__, url_prefix="/api/offers")


@offers_bp.get("")
@require_auth
def list_offers():
    offers = Offer.query.filter_by(
        business_id=g.current_business.id
    ).order_by(Offer.created_at.desc()).all()
    return jsonify({"offers": [o.to_dict() for o in offers]})


@offers_bp.post("/generate")
@require_auth
@rate_limit(max_calls=20, window_seconds=60)
def regenerate_offers():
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
    return jsonify({
        "offers": [o.to_dict() for o in created],
        "ai_mode": ai_mode,
    }), 201


@offers_bp.patch("/<int:offer_id>")
@require_auth
def toggle_offer(offer_id):
    offer = Offer.query.filter_by(id=offer_id, business_id=g.current_business.id).first()
    if not offer:
        return jsonify({"error": "Offer not found."}), 404

    data = request.get_json(silent=True) or {}
    if "is_active" in data:
        offer.is_active = bool(data["is_active"])
    else:
        offer.is_active = not offer.is_active

    db.session.commit()
    return jsonify({"offer": offer.to_dict()})
