"""Pydantic v2 request validation schemas and helpers."""

from __future__ import annotations

import re
from typing import Any, Literal

from flask import jsonify, request
from pydantic import BaseModel, ConfigDict, EmailStr, Field, ValidationError, field_validator

CONTROL_CHARS_RE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")


def _clean_text(value: str) -> str:
    """Strip leading/trailing whitespace and remove ASCII control characters."""
    return CONTROL_CHARS_RE.sub("", value).strip()


class StrictSchema(BaseModel):
    """Base schema that ignores unknown fields and cleans string inputs."""

    model_config = ConfigDict(extra="ignore", str_strip_whitespace=True)


class RegisterSchema(StrictSchema):
    """User registration payload."""

    email: EmailStr
    password: str = Field(min_length=6, max_length=128)
    owner_name: str = Field(default="Business Owner", min_length=1, max_length=120)
    business_name: str = Field(min_length=1, max_length=150)
    business_type: str = Field(default="Local Shop", min_length=1, max_length=80)
    location: str = Field(default="Bengaluru", min_length=1, max_length=150)
    starter_product: str = Field(default="", max_length=150)
    starter_price: float = Field(default=199.0, ge=0.0, le=1_000_000.0)

    @field_validator("email", mode="before")
    @classmethod
    def normalize_email(cls, v: Any) -> str:
        if not isinstance(v, str):
            raise ValueError("Please enter a valid email address.")
        return v.strip().lower()

    @field_validator(
        "owner_name", "business_name", "business_type", "location", "starter_product", mode="before"
    )
    @classmethod
    def sanitize_strings(cls, v: Any) -> str:
        if v is None:
            return ""
        return _clean_text(str(v))


class LoginSchema(StrictSchema):
    """User login payload."""

    email: EmailStr
    password: str = Field(min_length=1, max_length=128)

    @field_validator("email", mode="before")
    @classmethod
    def normalize_email(cls, v: Any) -> str:
        if not isinstance(v, str):
            raise ValueError("Please enter a valid email address.")
        return v.strip().lower()


class BusinessProfileUpdateSchema(StrictSchema):
    """Business profile update payload."""

    owner_name: str | None = Field(default=None, min_length=1, max_length=120)
    name: str | None = Field(default=None, min_length=1, max_length=150)
    business_type: str | None = Field(default=None, min_length=1, max_length=80)
    location: str | None = Field(default=None, min_length=1, max_length=150)
    target_audience: str | None = Field(default=None, max_length=300)
    brand_tone: str | None = Field(default=None, min_length=1, max_length=80)

    @field_validator("*", mode="before")
    @classmethod
    def sanitize_optional(cls, v: Any) -> Any:
        if isinstance(v, str):
            cleaned = _clean_text(v)
            return cleaned if cleaned != "" else None
        return v


class ProductCreateSchema(StrictSchema):
    """Create product/service payload."""

    name: str = Field(min_length=1, max_length=150)
    price: float = Field(default=0.0, ge=0.0, le=1_000_000.0)
    description: str = Field(default="", max_length=1000)

    @field_validator("name", "description", mode="before")
    @classmethod
    def sanitize_text(cls, v: Any) -> str:
        if v is None:
            return ""
        return _clean_text(str(v))


class ProductUpdateSchema(StrictSchema):
    """Update product/service payload."""

    name: str | None = Field(default=None, min_length=1, max_length=150)
    price: float | None = Field(default=None, ge=0.0, le=1_000_000.0)
    description: str | None = Field(default=None, max_length=1000)

    @field_validator("name", "description", mode="before")
    @classmethod
    def sanitize_text(cls, v: Any) -> Any:
        if isinstance(v, str):
            return _clean_text(v)
        return v


class ContentGenerateSchema(StrictSchema):
    """AI content generation payload."""

    product_name: str = Field(default="", max_length=150)
    platform: Literal["WhatsApp", "Instagram", "Facebook"] = "Instagram"
    tone: str = Field(default="", max_length=80)
    variation_seed: int = Field(default=0, ge=0, le=1000)

    @field_validator("product_name", "tone", mode="before")
    @classmethod
    def sanitize_text(cls, v: Any) -> str:
        if v is None:
            return ""
        return _clean_text(str(v))


class CampaignSuggestSchema(StrictSchema):
    """AI campaign suggestion payload."""

    product_name: str = Field(default="", max_length=150)
    target_audience: str = Field(default="", max_length=200)
    campaign_type: Literal["launch", "festival", "loyalty", "clearance"] = "launch"

    @field_validator("product_name", "target_audience", mode="before")
    @classmethod
    def sanitize_text(cls, v: Any) -> str:
        if v is None:
            return ""
        return _clean_text(str(v))


class CampaignPlanStepSchema(StrictSchema):
    """Single day step in a 7-day campaign plan."""

    day: int = Field(default=1, ge=1, le=30)
    channel: str = Field(default="Instagram", min_length=1, max_length=50)
    post_idea: str = Field(default="", max_length=500)
    timing: str = Field(default="6:00 PM", min_length=1, max_length=60)


class CampaignCreateSchema(StrictSchema):
    """Save a marketing campaign payload."""

    title: str = Field(min_length=1, max_length=180)
    product_name: str = Field(min_length=1, max_length=150)
    target_audience: str = Field(default="", max_length=200)
    campaign_type: Literal["launch", "festival", "loyalty", "clearance"] = "launch"
    summary: str = Field(default="", max_length=1000)
    status: Literal["Active", "Draft", "Completed"] = "Active"
    plan: list[CampaignPlanStepSchema] = Field(default_factory=list, max_length=14)


class CampaignUpdateSchema(StrictSchema):
    """Update an existing campaign payload."""

    status: Literal["Active", "Draft", "Completed"] | None = None
    title: str | None = Field(default=None, min_length=1, max_length=180)
    plan: list[CampaignPlanStepSchema] | None = Field(default=None, max_length=14)


class OfferToggleSchema(StrictSchema):
    """Toggle offer active status payload."""

    is_active: bool | None = None


class AnalyticsUpdateSchema(StrictSchema):
    """Update campaign analytics metrics payload."""

    reach: int | None = Field(default=None, ge=0, le=100_000_000)
    clicks: int | None = Field(default=None, ge=0, le=100_000_000)
    engagement: int | None = Field(default=None, ge=0, le=100_000_000)
    conversions: int | None = Field(default=None, ge=0, le=100_000_000)
    revenue: float | None = Field(default=None, ge=0.0, le=1_000_000_000.0)


class InsightsCreateSchema(StrictSchema):
    """Generate campaign improvement insights payload."""

    campaign_id: int | None = Field(default=None, ge=1)

    @field_validator("campaign_id", mode="before")
    @classmethod
    def empty_str_to_none(cls, v: Any) -> Any:
        if v == "":
            return None
        return v


def parse_json_body(schema_cls: type[StrictSchema]) -> tuple[Any | None, tuple[Any, int] | None]:
    """Parse and validate the JSON request body against a Pydantic schema."""
    raw = request.get_json(silent=True)
    if raw is None:
        raw = {}
    if not isinstance(raw, dict):
        return None, (jsonify({"error": "Request body must be a JSON object."}), 400)
    try:
        parsed = schema_cls.model_validate(raw)
        return parsed, None
    except ValidationError as exc:
        first = exc.errors()[0]
        field = ".".join(str(loc) for loc in first.get("loc", []))
        msg = first.get("msg", "Invalid input.")
        detail = f"{field}: {msg}" if field else msg
        return None, (jsonify({"error": detail}), 400)
