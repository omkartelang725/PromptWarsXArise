import os
from dotenv import load_dotenv

BASE_DIR = os.path.abspath(os.path.dirname(__file__))
load_dotenv(os.path.join(BASE_DIR, ".env"))


def _default_db_uri():
    if os.getenv("VERCEL"):
        return "sqlite:////tmp/marketmate.db"
    return f"sqlite:///{os.path.join(BASE_DIR, 'marketmate.db')}"


class Config:
    SECRET_KEY = os.getenv("FLASK_SECRET_KEY", "marketmate-dev-secret-change-in-prod")
    DEBUG = os.getenv("FLASK_DEBUG", "false").lower() == "true"
    CORS_ORIGINS = [
        o.strip()
        for o in os.getenv(
            "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
        ).split(",")
        if o.strip()
    ]
    SQLALCHEMY_DATABASE_URI = os.getenv("DATABASE_URL") or _default_db_uri()
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "").strip()
    GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash").strip()
