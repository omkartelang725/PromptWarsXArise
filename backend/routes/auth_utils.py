"""Authentication helpers: bcrypt password hashing, PyJWT tokens, and auth middleware."""

from __future__ import annotations

from collections.abc import Callable
from datetime import UTC, datetime, timedelta
from functools import wraps
from typing import Any

import bcrypt
import jwt
from flask import current_app, g, jsonify, request
from sqlalchemy.orm import joinedload
from werkzeug.security import check_password_hash

from extensions import db
from models import Business, User


def hash_password(password: str) -> str:
    """Hash a plaintext password using bcrypt."""
    salt = bcrypt.gensalt(rounds=12)
    return bcrypt.hashpw(password.encode("utf-8"), salt).decode("utf-8")


def verify_password(password: str, stored_hash: str) -> bool:
    """Verify a plaintext password against a bcrypt (or legacy werkzeug) hash."""
    if not stored_hash:
        return False
    if stored_hash.startswith(("$2a$", "$2b$", "$2y$")):
        try:
            return bcrypt.checkpw(password.encode("utf-8"), stored_hash.encode("utf-8"))
        except ValueError:
            return False
    return check_password_hash(stored_hash, password)


def create_token(user_id: int) -> str:
    """Create a signed HS256 JWT with issued-at and expiration claims."""
    now = datetime.now(UTC)
    ttl = int(current_app.config.get("JWT_EXPIRY_SECONDS", 60 * 60 * 24 * 7))
    payload = {
        "sub": str(user_id),
        "iat": now,
        "exp": now + timedelta(seconds=ttl),
    }
    return jwt.encode(payload, current_app.config["SECRET_KEY"], algorithm="HS256")


def verify_token(token: str) -> int | None:
    """Decode and validate an HS256 JWT, returning the user_id or None."""
    try:
        payload = jwt.decode(
            token,
            current_app.config["SECRET_KEY"],
            algorithms=["HS256"],
            options={"require": ["exp", "sub"]},
        )
        return int(payload["sub"])
    except (jwt.PyJWTError, ValueError, KeyError):
        return None


def require_auth(fn: Callable[..., Any]) -> Callable[..., Any]:
    """Require a valid Bearer JWT and load g.current_user and g.current_business."""

    @wraps(fn)
    def wrapper(*args: Any, **kwargs: Any) -> Any:
        auth_header = request.headers.get("Authorization", "")
        token = ""
        if auth_header.startswith("Bearer "):
            token = auth_header[7:].strip()

        user = None
        if token:
            user_id = verify_token(token)
            if user_id:
                user = (
                    db.session.query(User)
                    .options(joinedload(User.business).joinedload(Business.products))
                    .filter(User.id == user_id)
                    .first()
                )

        if not user:
            return jsonify({"error": "Authentication required. Please log in."}), 401

        business = user.business
        if not business:
            return jsonify({"error": "Business profile not found."}), 404

        g.current_user = user
        g.current_business = business
        return fn(*args, **kwargs)

    return wrapper
