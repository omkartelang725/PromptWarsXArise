"""Authentication routes: register, login, demo auto-login, and current user."""

from __future__ import annotations

from flask import Blueprint, g, jsonify

from extensions import db, limiter
from models import Business, Product, User
from routes.auth_utils import create_token, hash_password, require_auth, verify_password
from schemas import LoginSchema, RegisterSchema, parse_json_body
from seed import seed_demo_data

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")


@auth_bp.post("/register")
@limiter.limit("15 per minute")
def register():
    """Register a new business owner account and return a JWT."""
    payload, err = parse_json_body(RegisterSchema)
    if err:
        return err

    if User.query.filter_by(email=str(payload.email)).first():
        return jsonify({"error": "An account with this email already exists."}), 409

    user = User(
        email=str(payload.email),
        password_hash=hash_password(payload.password),
        owner_name=payload.owner_name or "Business Owner",
    )
    db.session.add(user)
    db.session.flush()

    business = Business(
        user_id=user.id,
        name=payload.business_name,
        business_type=payload.business_type,
        location=payload.location,
        target_audience="Local shoppers and neighborhood regulars",
        brand_tone="Warm & Friendly",
    )
    db.session.add(business)
    db.session.flush()

    if payload.starter_product:
        db.session.add(
            Product(
                business_id=business.id,
                name=payload.starter_product,
                price=payload.starter_price,
                description="Signature offering",
            )
        )

    db.session.commit()

    token = create_token(user.id)
    return (
        jsonify(
            {
                "token": token,
                "user": user.to_dict(),
                "business": business.to_dict(),
            }
        ),
        201,
    )


@auth_bp.post("/login")
@limiter.limit("20 per minute")
def login():
    """Authenticate an existing user with email and password."""
    payload, err = parse_json_body(LoginSchema)
    if err:
        return err

    user = User.query.filter_by(email=str(payload.email)).first()
    if not user or not verify_password(payload.password, user.password_hash):
        return jsonify({"error": "Invalid email or password."}), 401

    business = Business.query.filter_by(user_id=user.id).first()
    token = create_token(user.id)
    return jsonify(
        {
            "token": token,
            "user": user.to_dict(),
            "business": business.to_dict() if business else None,
        }
    )


@auth_bp.post("/demo")
@limiter.limit("30 per minute")
def demo_login():
    """Log into the seeded Demo Café account, auto-seeding if needed."""
    user = User.query.filter_by(email="demo@marketmate.ai").first()
    if not user:
        user = seed_demo_data()
    if not user:
        return jsonify({"error": "Demo account unavailable."}), 500
    business = Business.query.filter_by(user_id=user.id).first()
    token = create_token(user.id)
    return jsonify(
        {
            "token": token,
            "user": user.to_dict(),
            "business": business.to_dict() if business else None,
        }
    )


@auth_bp.get("/me")
@require_auth
def me():
    """Return the authenticated user and business profile."""
    return jsonify(
        {
            "user": g.current_user.to_dict(),
            "business": g.current_business.to_dict(),
        }
    )
