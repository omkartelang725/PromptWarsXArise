from flask import Blueprint, request, jsonify, g
from extensions import db
from models import Product
from routes.auth_utils import require_auth

business_bp = Blueprint("business", __name__, url_prefix="/api/business")


@business_bp.get("/profile")
@require_auth
def get_profile():
    return jsonify({
        "user": g.current_user.to_dict(),
        "business": g.current_business.to_dict(),
    })


@business_bp.put("/profile")
@require_auth
def update_profile():
    data = request.get_json(silent=True) or {}
    biz = g.current_business
    user = g.current_user

    if "owner_name" in data and data["owner_name"].strip():
        user.owner_name = data["owner_name"].strip()
    if "name" in data and data["name"].strip():
        biz.name = data["name"].strip()
    if "business_type" in data and data["business_type"].strip():
        biz.business_type = data["business_type"].strip()
    if "location" in data and data["location"].strip():
        biz.location = data["location"].strip()
    if "target_audience" in data:
        biz.target_audience = data["target_audience"].strip()
    if "brand_tone" in data and data["brand_tone"].strip():
        biz.brand_tone = data["brand_tone"].strip()

    db.session.commit()
    return jsonify({
        "user": user.to_dict(),
        "business": biz.to_dict(),
    })


@business_bp.post("/products")
@require_auth
def add_product():
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    if not name:
        return jsonify({"error": "Product name is required."}), 400

    try:
        price = float(data.get("price") or 0)
    except (ValueError, TypeError):
        return jsonify({"error": "Price must be a valid number."}), 400

    product = Product(
        business_id=g.current_business.id,
        name=name,
        price=max(0.0, price),
        description=(data.get("description") or "").strip(),
    )
    db.session.add(product)
    db.session.commit()
    return jsonify({"product": product.to_dict(), "business": g.current_business.to_dict()}), 201


@business_bp.put("/products/<int:product_id>")
@require_auth
def update_product(product_id):
    product = Product.query.filter_by(id=product_id, business_id=g.current_business.id).first()
    if not product:
        return jsonify({"error": "Product not found."}), 404

    data = request.get_json(silent=True) or {}
    if "name" in data and data["name"].strip():
        product.name = data["name"].strip()
    if "price" in data:
        try:
            product.price = max(0.0, float(data["price"]))
        except (ValueError, TypeError):
            return jsonify({"error": "Price must be a valid number."}), 400
    if "description" in data:
        product.description = data["description"].strip()

    db.session.commit()
    return jsonify({"product": product.to_dict(), "business": g.current_business.to_dict()})


@business_bp.delete("/products/<int:product_id>")
@require_auth
def delete_product(product_id):
    product = Product.query.filter_by(id=product_id, business_id=g.current_business.id).first()
    if not product:
        return jsonify({"error": "Product not found."}), 404

    db.session.delete(product)
    db.session.commit()
    return jsonify({"deleted_id": product_id, "business": g.current_business.to_dict()})
