import re
from flask import Blueprint, request, jsonify, g
from werkzeug.security import generate_password_hash, check_password_hash
from extensions import db
from models import User, Business, Product
from routes.auth_utils import create_token, require_auth
from routes.rate_limit import rate_limit

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


@auth_bp.post("/register")
@rate_limit(max_calls=15, window_seconds=60)
def register():
    data = request.get_json(silent=True) or {}
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""
    owner_name = (data.get("owner_name") or "Business Owner").strip()
    business_name = (data.get("business_name") or "").strip()
    business_type = (data.get("business_type") or "Local Shop").strip()
    location = (data.get("location") or "Bengaluru").strip()

    if not email or not password or not business_name:
        return jsonify({"error": "Email, password, and business name are required."}), 400
    if not EMAIL_RE.match(email):
        return jsonify({"error": "Please enter a valid email address."}), 400
    if len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters."}), 400

    if User.query.filter_by(email=email).first():
        return jsonify({"error": "An account with this email already exists."}), 409

    starter_product = (data.get("starter_product") or "").strip()
    starter_price = 199.0
    if starter_product and "starter_price" in data and data.get("starter_price") not in (None, ""):
        try:
            starter_price = max(0.0, float(data.get("starter_price")))
        except (ValueError, TypeError):
            return jsonify({"error": "Starter price must be a valid number."}), 400

    user = User(
        email=email,
        password_hash=generate_password_hash(password),
        owner_name=owner_name,
    )
    db.session.add(user)
    db.session.flush()

    business = Business(
        user_id=user.id,
        name=business_name,
        business_type=business_type,
        location=location,
        target_audience="Local shoppers and neighborhood regulars",
        brand_tone="Warm & Friendly",
    )
    db.session.add(business)
    db.session.flush()

    if starter_product:
        db.session.add(
            Product(
                business_id=business.id,
                name=starter_product,
                price=starter_price,
                description="Signature offering",
            )
        )

    db.session.commit()

    token = create_token(user.id)
    return jsonify({
        "token": token,
        "user": user.to_dict(),
        "business": business.to_dict(),
    }), 201


@auth_bp.post("/login")
@rate_limit(max_calls=20, window_seconds=60)
def login():
    data = request.get_json(silent=True) or {}
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    user = User.query.filter_by(email=email).first()
    if not user or not check_password_hash(user.password_hash, password):
        return jsonify({"error": "Invalid email or password."}), 401

    business = Business.query.filter_by(user_id=user.id).first()
    token = create_token(user.id)
    return jsonify({
        "token": token,
        "user": user.to_dict(),
        "business": business.to_dict() if business else None,
    })


@auth_bp.post("/demo")
@rate_limit(max_calls=30, window_seconds=60)
def demo_login():
    user = User.query.filter_by(email="demo@marketmate.ai").first()
    if not user:
        return jsonify({"error": "Demo account not seeded."}), 404
    business = Business.query.filter_by(user_id=user.id).first()
    token = create_token(user.id)
    return jsonify({
        "token": token,
        "user": user.to_dict(),
        "business": business.to_dict(),
    })


@auth_bp.get("/me")
@require_auth
def me():
    return jsonify({
        "user": g.current_user.to_dict(),
        "business": g.current_business.to_dict(),
    })
