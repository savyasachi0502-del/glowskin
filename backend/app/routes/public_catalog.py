from fastapi import APIRouter
from ..auth import serialize_doc
from ..database import require_database

router = APIRouter()


@router.get("/categories")
async def list_categories(kind: str | None = None):
    db = require_database()
    filters = {"kind": kind} if kind else {}
    cursor = db.categories.find(filters).sort("name", 1)
    return [serialize_doc(row) async for row in cursor]


@router.get("/ingredients")
async def list_ingredients(q: str | None = None, category: str | None = None):
    db = require_database()
    filters: dict = {}
    if q:
        filters["$or"] = [
            {key: {"$regex": q, "$options": "i"}}
            for key in ("name", "alsoKnownAs", "summary")
        ]
    if category and category.lower() != "all":
        filters["category"] = {"$regex": f"^{category}$", "$options": "i"}
    cursor = db.ingredients.find(filters).sort("name", 1)
    return [serialize_doc(row) async for row in cursor]


@router.get("/knowledge")
async def list_approved_knowledge():
    db = require_database()
    cursor = db.knowledge.find({"status": "approved"}).sort("updated_at", -1)
    return [serialize_doc(row) async for row in cursor]


@router.get("/settings")
async def get_public_settings():
    db = require_database()
    doc = await db.settings.find_one({"key": "site"})
    if not doc:
        return {
            "brandName": "GlowSkin",
            "tagline": "LEARN · DISCOVER · GLOW",
            "logoUrl": "",
            "contactEmail": "hello@glowskin.app",
            "showBanner": True,
            "bannerText": "Explore our Ingredients Encyclopedia, Product Compare, and Hydration Tracker.",
            "instagramUrl": "",
            "youtubeUrl": "",
            "twitterUrl": "",
            "seoTitle": "GlowSkin — Learn · Discover · Glow",
            "seoDescription": "Your everyday skincare companion.",
            "privacyPolicy": "",
            "termsText": "",
        }
    return serialize_doc(doc)
