"""Business profile and product/service catalog routes."""

from __future__ import annotations

from flask import Blueprint, g, jsonify

from extensions import db
from models import Product
from routes.auth_utils import require_auth
from schemas import (
    BusinessProfileUpdateSchema,
    ProductCreateSchema,
    ProductUpdateSchema,
    parse_json_body,
)

business_bp = Blueprint("business", __name__, url_prefix="/api/business")


@business_bp.get("/profile")
@require_auth
def get_profile():
    """Return the authenticated user's business profile and products."""
    return jsonify(
        {
            "user": g.current_user.to_dict(),
            "business": g.current_business.to_dict(),
        }
    )


@business_bp.put("/profile")
@require_auth
def update_profile():
    """Update the authenticated user's business profile fields."""
    payload, err = parse_json_body(BusinessProfileUpdateSchema)
    if err:
        return err

    biz = g.current_business
    user = g.current_user

    if payload.owner_name is not None:
        user.owner_name = payload.owner_name
    if payload.name is not None:
        biz.name = payload.name
    if payload.business_type is not None:
        biz.business_type = payload.business_type
    if payload.location is not None:
        biz.location = payload.location
    if payload.target_audience is not None:
        biz.target_audience = payload.target_audience
    if payload.brand_tone is not None:
        biz.brand_tone = payload.brand_tone

    db.session.commit()
    return jsonify(
        {
            "user": user.to_dict(),
            "business": biz.to_dict(),
        }
    )


@business_bp.post("/products")
@require_auth
def add_product():
    """Add a product or service to the authenticated user's business."""
    payload, err = parse_json_body(ProductCreateSchema)
    if err:
        return err

    product = Product(
        business_id=g.current_business.id,
        name=payload.name,
        price=payload.price,
        description=payload.description,
    )
    db.session.add(product)
    db.session.commit()
    return jsonify({"product": product.to_dict(), "business": g.current_business.to_dict()}), 201


@business_bp.put("/products/<int:product_id>")
@require_auth
def update_product(product_id: int):
    """Update an existing product owned by the authenticated business."""
    product = Product.query.filter_by(id=product_id, business_id=g.current_business.id).first()
    if not product:
        return jsonify({"error": "Product not found."}), 404

    payload, err = parse_json_body(ProductUpdateSchema)
    if err:
        return err

    if payload.name is not None:
        product.name = payload.name
    if payload.price is not None:
        product.price = payload.price
    if payload.description is not None:
        product.description = payload.description

    db.session.commit()
    return jsonify({"product": product.to_dict(), "business": g.current_business.to_dict()})


@business_bp.delete("/products/<int:product_id>")
@require_auth
def delete_product(product_id: int):
    """Delete a product owned by the authenticated business."""
    product = Product.query.filter_by(id=product_id, business_id=g.current_business.id).first()
    if not product:
        return jsonify({"error": "Product not found."}), 404

    db.session.delete(product)
    db.session.commit()
    return jsonify({"deleted_id": product_id, "business": g.current_business.to_dict()})
