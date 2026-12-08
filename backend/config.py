"""Application configuration loaded from environment variables."""

import os

from dotenv import load_dotenv

BASE_DIR = os.path.abspath(os.path.dirname(__file__))
load_dotenv(os.path.join(BASE_DIR, ".env"))


def _default_db_uri() -> str:
    """Return SQLite URI using /tmp on Vercel serverless or local backend dir."""
    if os.getenv("VERCEL"):
        return "sqlite:////tmp/marketmate.db"
    return f"sqlite:///{os.path.join(BASE_DIR, 'marketmate.db')}"


def _parse_cors_origins() -> list[str]:
    """Parse strict CORS allowlist from environment; never allow wildcard '*'."""
    default_origins = (
        "http://localhost:5173,http://127.0.0.1:5173," "https://promptwarsxarise.vercel.app"
    )
    raw = os.getenv("CORS_ORIGINS", default_origins)
    origins = [o.strip() for o in raw.split(",") if o.strip() and o.strip() != "*"]
    return origins or ["http://localhost:5173"]


class Config:
    """Base configuration for MarketMate AI Flask API."""

    SECRET_KEY: str = os.getenv(
        "FLASK_SECRET_KEY", "marketmate-dev-secret-key-change-in-production-32b"
    )
    DEBUG: bool = os.getenv("FLASK_DEBUG", "false").lower() == "true"
    CORS_ORIGINS: list[str] = _parse_cors_origins()
    SQLALCHEMY_DATABASE_URI: str = os.getenv("DATABASE_URL") or _default_db_uri()
    SQLALCHEMY_TRACK_MODIFICATIONS: bool = False
    JWT_EXPIRY_SECONDS: int = int(os.getenv("JWT_EXPIRY_SECONDS", str(60 * 60 * 24 * 7)))
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "").strip()
    GEMINI_MODEL: str = os.getenv("GEMINI_MODEL", "gemini-2.5-flash").strip()
    GEMINI_TIMEOUT_SECONDS: int = int(os.getenv("GEMINI_TIMEOUT_SECONDS", "12"))
    AI_CACHE_TTL_SECONDS: int = int(os.getenv("AI_CACHE_TTL_SECONDS", "300"))
    RATELIMIT_STORAGE_URI: str = os.getenv("RATELIMIT_STORAGE_URI", "memory://")
    RATELIMIT_HEADERS_ENABLED: bool = True
    COMPRESS_MIN_SIZE: int = 500
