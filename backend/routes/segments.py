"""Customer segmentation routes."""

from __future__ import annotations

import json

from flask import Blueprint, g, jsonify, request

from extensions import db, limiter
from models import CustomerSegment
from routes.auth_utils import require_auth
from services.ai_service import generate_segments

segments_bp = Blueprint("segments", __name__, url_prefix="/api/segments")


@segments_bp.get("")
@require_auth
def list_segments():
    """List customer segments for the current business with pagination."""
    page = max(1, request.args.get("page", 1, type=int))
    per_page = min(50, max(1, request.args.get("per_page", 20, type=int)))
    pagination = (
        CustomerSegment.query.filter_by(business_id=g.current_business.id)
        .order_by(CustomerSegment.size_percent.desc())
        .paginate(page=page, per_page=per_page, error_out=False)
    )
    return jsonify(
        {
            "segments": [s.to_dict() for s in pagination.items],
            "pagination": {
                "page": page,
                "per_page": per_page,
                "total": pagination.total,
                "pages": pagination.pages,
            },
        }
    )


@segments_bp.post("/generate")
@require_auth
@limiter.limit("20 per minute")
def regenerate_segments():
    """Generate and persist customer segments using Gemini or local fallback."""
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
    return (
        jsonify(
            {
                "segments": [s.to_dict() for s in created],
                "ai_mode": ai_mode,
            }
        ),
        201,
    )
