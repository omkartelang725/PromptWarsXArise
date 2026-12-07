import json
from flask import Blueprint, jsonify, g
from extensions import db
from models import CustomerSegment
from routes.auth_utils import require_auth
from routes.rate_limit import rate_limit
from services.ai_service import generate_segments

segments_bp = Blueprint("segments", __name__, url_prefix="/api/segments")


@segments_bp.get("")
@require_auth
def list_segments():
    segments = CustomerSegment.query.filter_by(
        business_id=g.current_business.id
    ).order_by(CustomerSegment.size_percent.desc()).all()
    return jsonify({"segments": [s.to_dict() for s in segments]})


@segments_bp.post("/generate")
@require_auth
@rate_limit(max_calls=20, window_seconds=60)
def regenerate_segments():
    result, ai_mode = generate_segments(g.current_business)

    CustomerSegment.query.filter_by(business_id=g.current_business.id).delete()
    created = []
    for seg in result["segments"]:
        row = CustomerSegment(
            business_id=g.current_business.id,
            name=seg["name"],
            size_percent=seg["size_percent"],
            estimated_count=seg["estimated_count"],
            description=seg["description"],
            interests_json=json.dumps(seg["interests"]),
            best_channel=seg["best_channel"],
            peak_time=seg["peak_time"],
        )
        db.session.add(row)
        created.append(row)

    db.session.commit()
    return jsonify({
        "segments": [s.to_dict() for s in created],
        "ai_mode": ai_mode,
    }), 201
