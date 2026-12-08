"""MarketMate AI Flask application factory and security middleware."""

from __future__ import annotations

from typing import Any

from flask import Flask, Response, jsonify, request
from flask_cors import CORS
from sqlalchemy import text

from config import Config
from extensions import compress, db, limiter
from routes.analytics import analytics_bp
from routes.auth import auth_bp
from routes.business import business_bp
from routes.campaigns import campaigns_bp
from routes.content import content_bp
from routes.offers import offers_bp
from routes.segments import segments_bp
from seed import seed_demo_data


def create_app(test_config: dict[str, Any] | None = None) -> Flask:
    """Create and configure the Flask application instance."""
    app = Flask(__name__)
    app.config.from_object(Config)
    if test_config:
        app.config.update(test_config)

    if app.config.get("TESTING") and "RATELIMIT_ENABLED" not in (test_config or {}):
        app.config["RATELIMIT_ENABLED"] = False

    CORS(
        app,
        resources={
            r"/api/*": {
                "origins": app.config.get("CORS_ORIGINS", ["http://localhost:5173"]),
                "allow_headers": ["Content-Type", "Authorization"],
                "methods": ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
            }
        },
    )
    db.init_app(app)
    limiter.init_app(app)
    compress.init_app(app)

    app.register_blueprint(auth_bp)
    app.register_blueprint(business_bp)
    app.register_blueprint(content_bp)
    app.register_blueprint(campaigns_bp)
    app.register_blueprint(segments_bp)
    app.register_blueprint(offers_bp)
    app.register_blueprint(analytics_bp)

    @app.after_request
    def apply_security_headers(response: Response) -> Response:
        """Attach standard security headers to every API response."""
        response.headers.setdefault(
            "Content-Security-Policy",
            "default-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'self'",
        )
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("X-Frame-Options", "DENY")
        response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
        response.headers.setdefault(
            "Permissions-Policy", "camera=(), microphone=(), geolocation=()"
        )
        response.headers.setdefault("Cross-Origin-Opener-Policy", "same-origin")
        response.headers.setdefault("X-Permitted-Cross-Domain-Policies", "none")
        if request.is_secure:
            response.headers.setdefault(
                "Strict-Transport-Security", "max-age=31536000; includeSubDomains"
            )
        return response

    @app.get("/api/health")
    def health() -> tuple[Response, int]:
        """Health check endpoint verifying API and database readiness."""
        db_ok = True
        try:
            db.session.execute(text("SELECT 1"))
        except Exception as exc:
            app.logger.error("Health check DB failure: %s", exc)
            db_ok = False
        status_code = 200 if db_ok else 503
        return (
            jsonify(
                {
                    "status": "ok" if db_ok else "degraded",
                    "service": "MarketMate AI API",
                    "database": "ok" if db_ok else "unavailable",
                    "gemini_configured": bool(app.config.get("GEMINI_API_KEY")),
                }
            ),
            status_code,
        )

    @app.errorhandler(400)
    def handle_bad_request(err: Any) -> tuple[Response, int]:
        return jsonify({"error": "Invalid request."}), 400

    @app.errorhandler(404)
    def handle_not_found(err: Any) -> tuple[Response, int]:
        return jsonify({"error": "Resource not found."}), 404

    @app.errorhandler(429)
    def handle_rate_limit(err: Any) -> tuple[Response, int]:
        return jsonify({"error": "Too many requests. Please try again shortly."}), 429

    @app.errorhandler(500)
    def handle_internal_error(err: Any) -> tuple[Response, int]:
        app.logger.exception("Unhandled server error: %s", err)
        return jsonify({"error": "An unexpected server error occurred."}), 500

    with app.app_context():
        db.create_all()
        seed_demo_data()

    return app


app = create_app()

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=app.config.get("DEBUG", False))
