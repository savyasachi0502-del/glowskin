from datetime import datetime, timezone
from bson import ObjectId
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, Field
from ..auth import serialize_doc
from ..database import require_database

router = APIRouter()


class ReviewIn(BaseModel):
    author: str = Field(min_length=1, max_length=60)
    rating: int = Field(ge=1, le=5)
    text: str = Field(min_length=2, max_length=1000)


@router.get("")
async def list_products(
    q: str | None = None,
    category: str | None = None,
    skin_type: str | None = None,
    limit: int = Query(100, ge=1, le=200),
):
    db = require_database()
    filters: dict = {}
    if q:
        filters["$or"] = [
            {key: {"$regex": q, "$options": "i"}}
            for key in ("name", "brand", "skin", "note", "description")
        ]
    if category and category.lower() != "all":
        filters["type"] = {"$regex": f"^{category}$", "$options": "i"}
    if skin_type and skin_type.lower() != "all":
        filters["skinTypes"] = {"$in": [skin_type, "All"]}

    cursor = db.products.find(filters).sort("created_at", -1).limit(limit)
    rows = []
    async for row in cursor:
        doc = serialize_doc(row)
        doc["reviews"] = [r for r in doc.get("reviews", []) if r.get("approved", True)]
        rows.append(doc)
    return rows


@router.get("/{product_id}")
async def get_product(product_id: str):
    db = require_database()
    row = None
    if ObjectId.is_valid(product_id):
        row = await db.products.find_one({"_id": ObjectId(product_id)})
    if row is None:
        row = await db.products.find_one({"slug": product_id})
    if not row:
        raise HTTPException(status_code=404, detail="Product not found.")
    doc = serialize_doc(row)
    doc["reviews"] = [r for r in doc.get("reviews", []) if r.get("approved", True)]
    return doc


@router.post("/{product_id}/reviews", status_code=201)
async def add_review(product_id: str, payload: ReviewIn):
    db = require_database()
    if not ObjectId.is_valid(product_id):
        raise HTTPException(status_code=400, detail="Invalid product ID.")
    product = await db.products.find_one({"_id": ObjectId(product_id)})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found.")

    review_doc = {
        "id": str(ObjectId()),
        "product_id": product_id,
        "product_name": product.get("name", ""),
        "author": payload.author.strip(),
        "rating": payload.rating,
        "text": payload.text.strip(),
        "approved": False,  # Requires admin moderation before public display
        "created_at": datetime.now(timezone.utc),
    }
    await db.reviews.insert_one(review_doc)
    return {
        "message": "Review submitted for approval.",
        "review": serialize_doc(review_doc),
    }
