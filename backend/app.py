from flask import Flask, jsonify
from flask_cors import CORS
from config import Config
from extensions import db
from seed import seed_demo_data
from routes.auth import auth_bp
from routes.business import business_bp
from routes.content import content_bp
from routes.campaigns import campaigns_bp
from routes.segments import segments_bp
from routes.offers import offers_bp
from routes.analytics import analytics_bp


def create_app(test_config=None):
    app = Flask(__name__)
    app.config.from_object(Config)
    if test_config:
        app.config.update(test_config)

    CORS(app, resources={r"/api/*": {"origins": app.config.get("CORS_ORIGINS", ["http://localhost:5173"])}})
    db.init_app(app)

    app.register_blueprint(auth_bp)
    app.register_blueprint(business_bp)
    app.register_blueprint(content_bp)
    app.register_blueprint(campaigns_bp)
    app.register_blueprint(segments_bp)
    app.register_blueprint(offers_bp)
    app.register_blueprint(analytics_bp)

    @app.get("/api/health")
    def health():
        return jsonify({
            "status": "ok",
            "service": "MarketMate AI API",
            "gemini_configured": bool(app.config.get("GEMINI_API_KEY")),
        })

    with app.app_context():
        db.create_all()
        seed_demo_data()

    return app


app = create_app()

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=app.config.get("DEBUG", False))
