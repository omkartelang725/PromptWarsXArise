from functools import wraps
from flask import request, jsonify, current_app, g
from itsdangerous import URLSafeTimedSerializer, BadSignature, SignatureExpired
from extensions import db
from models import User, Business


def create_token(user_id: int) -> str:
    s = URLSafeTimedSerializer(current_app.config["SECRET_KEY"])
    return s.dumps({"user_id": user_id}, salt="marketmate-auth")


def verify_token(token: str):
    s = URLSafeTimedSerializer(current_app.config["SECRET_KEY"])
    try:
        data = s.loads(token, salt="marketmate-auth", max_age=60 * 60 * 24 * 7)
        return data.get("user_id")
    except (BadSignature, SignatureExpired):
        return None


def require_auth(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        auth_header = request.headers.get("Authorization", "")
        token = ""
        if auth_header.startswith("Bearer "):
            token = auth_header[7:].strip()

        user = None
        if token:
            user_id = verify_token(token)
            if user_id:
                user = db.session.get(User, user_id)

        if not user:
            return jsonify({"error": "Authentication required. Please log in."}), 401

        business = Business.query.filter_by(user_id=user.id).first()
        if not business:
            return jsonify({"error": "Business profile not found."}), 404

        g.current_user = user
        g.current_business = business
        return fn(*args, **kwargs)

    return wrapper
