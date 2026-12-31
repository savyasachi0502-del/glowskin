import re
from datetime import datetime, timezone
from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from ..auth import require_admin, serialize_doc, serialize_user
from ..database import require_database

router = APIRouter(dependencies=[Depends(require_admin)])


def slugify(text: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return slug or str(ObjectId())


def parse_oid(oid: str) -> ObjectId:
    if not ObjectId.is_valid(oid):
        raise HTTPException(status_code=400, detail="Invalid ID format.")
    return ObjectId(oid)


# ─── Pydantic Models ──────────────────────────────────────────────────────────

class ProductIn(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    brand: str = Field(min_length=1, max_length=80)
    type: str = Field(min_length=1, max_length=60)
    price: float = Field(gt=0)
    rating: float = Field(default=4.8, ge=0, le=5)
    skin: str = "All skin types"
    skinTypes: list[str] = Field(default_factory=lambda: ["All"])
    concerns: list[str] = Field(default_factory=list)
    ingredients: list[str] = Field(default_factory=list)
    note: str = ""
    description: str = ""
    usage: str = ""
    precautions: str = ""
    paoMonths: int = Field(default=12, ge=1, le=60)
    buyUrl: str = ""
    imageUrl: str = ""
    icon: str = "💧"
    color: str = "#e8eee3"
    availability: str = Field(default="in_stock", pattern="^(in_stock|out_of_stock|discontinued)$")
    timeOfDay: str = Field(default="both", pattern="^(morning|evening|both)$")


class CategoryIn(BaseModel):
    name: str = Field(min_length=2, max_length=60)
    kind: str = Field(default="product", pattern="^(product|concern|ingredient|article)$")
    description: str = ""


class IngredientIn(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    alsoKnownAs: str = ""
    category: str = Field(default="Actives", max_length=60)
    icon: str = "💧"
    color: str = "#e8eee4"
    summary: str = ""
    benefits: list[str] = Field(default_factory=list)
    commonUses: str = ""
    skinTypes: list[str] = Field(default_factory=list)
    pairsWellWith: list[str] = Field(default_factory=list)
    useCarefullyWith: list[str] = Field(default_factory=list)
    precautions: str = ""
    pregnancySafe: str = "Consult your doctor"
    sourceUrl: str = ""


class ArticleIn(BaseModel):
    title: str = Field(min_length=3, max_length=160)
    tag: str = Field(default="Skin basics", max_length=60)
    time: str = "4 min read"
    imageUrl: str = ""
    image: str = "photo-1608248543803-ba4f8c70ae0b"
    imageAlt: str = ""
    summary: str = ""
    body: list[str] = Field(default_factory=list)
    status: str = Field(default="published", pattern="^(published|draft|scheduled)$")


class UserUpdateIn(BaseModel):
    role: str | None = Field(default=None, pattern="^(user|admin)$")
    is_active: bool | None = None


class ReviewUpdateIn(BaseModel):
    approved: bool


class KnowledgeIn(BaseModel):
    title: str = Field(min_length=2, max_length=160)
    category: str = Field(default="General", max_length=60)
    keywords: list[str] = Field(default_factory=list)
    answer: str = Field(min_length=5, max_length=4000)
    sourceName: str = ""
    sourceUrl: str = ""
    status: str = Field(default="approved", pattern="^(approved|draft)$")


class SettingsIn(BaseModel):
    brandName: str = Field(min_length=1, max_length=80)
    tagline: str = ""
    logoUrl: str = ""
    contactEmail: str = ""
    showBanner: bool = True
    bannerText: str = ""
    instagramUrl: str = ""
    youtubeUrl: str = ""
    twitterUrl: str = ""
    seoTitle: str = ""
    seoDescription: str = ""
    privacyPolicy: str = ""
    termsText: str = ""


# ─── Analytics ────────────────────────────────────────────────────────────────

@router.get("/analytics")
async def get_analytics():
    db = require_database()
    total_users = await db.users.count_documents({})
    active_users = await db.users.count_documents({"is_active": True})
    total_products = await db.products.count_documents({})
    total_categories = await db.categories.count_documents({})
    total_ingredients = await db.ingredients.count_documents({})
    total_articles = await db.articles.count_documents({})
    published_articles = await db.articles.count_documents({"status": "published"})
    total_reviews = await db.reviews.count_documents({})
    pending_reviews = await db.reviews.count_documents({"approved": False})
    total_knowledge = await db.knowledge.count_documents({})
    approved_knowledge = await db.knowledge.count_documents({"status": "approved"})

    recent_users = [serialize_user(u) async for u in db.users.find().sort("created_at", -1).limit(5)]
    recent_reviews = [serialize_doc(r) async for r in db.reviews.find().sort("created_at", -1).limit(5)]

    category_breakdown = []
    async for row in db.products.aggregate([
        {"$group": {"_id": "$type", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
    ]):
        category_breakdown.append({"category": row["_id"] or "Other", "count": row["count"]})

    return {
        "counts": {
            "users": total_users,
            "activeUsers": active_users,
            "products": total_products,
            "categories": total_categories,
            "ingredients": total_ingredients,
            "articles": total_articles,
            "publishedArticles": published_articles,
            "reviews": total_reviews,
            "pendingReviews": pending_reviews,
            "knowledge": total_knowledge,
            "approvedKnowledge": approved_knowledge,
        },
        "recentUsers": recent_users,
        "recentReviews": recent_reviews,
        "categoryBreakdown": category_breakdown,
    }


# ─── Products CRUD ────────────────────────────────────────────────────────────

@router.get("/products")
async def admin_list_products(q: str | None = None):
    db = require_database()
    filters = {}
    if q:
        filters["$or"] = [{k: {"$regex": q, "$options": "i"}} for k in ("name", "brand", "type")]
    return [serialize_doc(r) async for r in db.products.find(filters).sort("created_at", -1)]


@router.post("/products", status_code=201)
async def create_product(payload: ProductIn):
    db = require_database()
    now = datetime.now(timezone.utc)
    slug = f"{slugify(payload.name)}-{str(ObjectId())[-5:]}"
    doc = {**payload.model_dump(), "slug": slug, "created_at": now, "updated_at": now}
    res = await db.products.insert_one(doc)
    doc["_id"] = res.inserted_id
    return serialize_doc(doc)


@router.put("/products/{product_id}")
async def update_product(product_id: str, payload: ProductIn):
    db = require_database()
    oid = parse_oid(product_id)
    update_doc = {**payload.model_dump(), "updated_at": datetime.now(timezone.utc)}
    res = await db.products.find_one_and_update(
        {"_id": oid},
        {"$set": update_doc},
        return_document=True,
    )
    if not res:
        raise HTTPException(status_code=404, detail="Product not found.")
    return serialize_doc(res)


@router.delete("/products/{product_id}")
async def delete_product(product_id: str):
    db = require_database()
    oid = parse_oid(product_id)
    res = await db.products.delete_one({"_id": oid})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Product not found.")
    await db.reviews.delete_many({"product_id": product_id})
    return {"deleted": True, "id": product_id}


# ─── Categories CRUD ──────────────────────────────────────────────────────────

@router.get("/categories")
async def admin_list_categories():
    db = require_database()
    return [serialize_doc(r) async for r in db.categories.find().sort("kind", 1)]


@router.post("/categories", status_code=201)
async def create_category(payload: CategoryIn):
    db = require_database()
    now = datetime.now(timezone.utc)
    slug = f"{payload.kind}-{slugify(payload.name)}"
    if await db.categories.find_one({"slug": slug}):
        raise HTTPException(status_code=409, detail="This category already exists.")
    doc = {**payload.model_dump(), "slug": slug, "created_at": now}
    res = await db.categories.insert_one(doc)
    doc["_id"] = res.inserted_id
    return serialize_doc(doc)


@router.put("/categories/{category_id}")
async def update_category(category_id: str, payload: CategoryIn):
    db = require_database()
    oid = parse_oid(category_id)
    res = await db.categories.find_one_and_update(
        {"_id": oid},
        {"$set": {**payload.model_dump(), "updated_at": datetime.now(timezone.utc)}},
        return_document=True,
    )
    if not res:
        raise HTTPException(status_code=404, detail="Category not found.")
    return serialize_doc(res)


@router.delete("/categories/{category_id}")
async def delete_category(category_id: str):
    db = require_database()
    res = await db.categories.delete_one({"_id": parse_oid(category_id)})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Category not found.")
    return {"deleted": True, "id": category_id}


# ─── Ingredients CRUD ─────────────────────────────────────────────────────────

@router.get("/ingredients")
async def admin_list_ingredients(q: str | None = None):
    db = require_database()
    filters = {}
    if q:
        filters["$or"] = [{k: {"$regex": q, "$options": "i"}} for k in ("name", "alsoKnownAs", "category")]
    return [serialize_doc(r) async for r in db.ingredients.find(filters).sort("name", 1)]


@router.post("/ingredients", status_code=201)
async def create_ingredient(payload: IngredientIn):
    db = require_database()
    now = datetime.now(timezone.utc)
    slug = f"{slugify(payload.name)}-{str(ObjectId())[-4:]}"
    doc = {**payload.model_dump(), "slug": slug, "created_at": now, "updated_at": now}
    res = await db.ingredients.insert_one(doc)
    doc["_id"] = res.inserted_id
    return serialize_doc(doc)


@router.put("/ingredients/{ingredient_id}")
async def update_ingredient(ingredient_id: str, payload: IngredientIn):
    db = require_database()
    oid = parse_oid(ingredient_id)
    res = await db.ingredients.find_one_and_update(
        {"_id": oid},
        {"$set": {**payload.model_dump(), "updated_at": datetime.now(timezone.utc)}},
        return_document=True,
    )
    if not res:
        raise HTTPException(status_code=404, detail="Ingredient not found.")
    return serialize_doc(res)


@router.delete("/ingredients/{ingredient_id}")
async def delete_ingredient(ingredient_id: str):
    db = require_database()
    res = await db.ingredients.delete_one({"_id": parse_oid(ingredient_id)})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Ingredient not found.")
    return {"deleted": True, "id": ingredient_id}


# ─── Articles CRUD ────────────────────────────────────────────────────────────

@router.get("/articles")
async def admin_list_articles(q: str | None = None):
    db = require_database()
    filters = {}
    if q:
        filters["$or"] = [{k: {"$regex": q, "$options": "i"}} for k in ("title", "tag", "summary")]
    return [serialize_doc(r) async for r in db.articles.find(filters).sort("created_at", -1)]


@router.post("/articles", status_code=201)
async def create_article(payload: ArticleIn):
    db = require_database()
    now = datetime.now(timezone.utc)
    slug = f"{slugify(payload.title)}-{str(ObjectId())[-5:]}"
    doc = {**payload.model_dump(), "slug": slug, "created_at": now, "updated_at": now}
    res = await db.articles.insert_one(doc)
    doc["_id"] = res.inserted_id
    return serialize_doc(doc)


@router.put("/articles/{article_id}")
async def update_article(article_id: str, payload: ArticleIn):
    db = require_database()
    oid = parse_oid(article_id)
    res = await db.articles.find_one_and_update(
        {"_id": oid},
        {"$set": {**payload.model_dump(), "updated_at": datetime.now(timezone.utc)}},
        return_document=True,
    )
    if not res:
        raise HTTPException(status_code=404, detail="Article not found.")
    return serialize_doc(res)


@router.delete("/articles/{article_id}")
async def delete_article(article_id: str):
    db = require_database()
    res = await db.articles.delete_one({"_id": parse_oid(article_id)})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Article not found.")
    return {"deleted": True, "id": article_id}


# ─── Users Management ─────────────────────────────────────────────────────────

@router.get("/users")
async def admin_list_users(q: str | None = None):
    db = require_database()
    filters = {}
    if q:
        filters["$or"] = [{k: {"$regex": q, "$options": "i"}} for k in ("name", "email", "role")]
    return [serialize_user(r) async for r in db.users.find(filters).sort("created_at", -1)]


@router.put("/users/{user_id}")
async def admin_update_user(user_id: str, payload: UserUpdateIn, current_admin: dict = Depends(require_admin)):
    db = require_database()
    oid = parse_oid(user_id)
    if user_id == current_admin["id"] and payload.is_active is False:
        raise HTTPException(status_code=400, detail="You cannot deactivate your own admin account.")
    updates = {k: v for k, v in payload.model_dump().items() if v is not None}
    if not updates:
        raise HTTPException(status_code=400, detail="No updates provided.")
    updates["updated_at"] = datetime.now(timezone.utc)
    res = await db.users.find_one_and_update({"_id": oid}, {"$set": updates}, return_document=True)
    if not res:
        raise HTTPException(status_code=404, detail="User not found.")
    return serialize_user(res)


# ─── Reviews Management ───────────────────────────────────────────────────────

@router.get("/reviews")
async def admin_list_reviews(status_filter: str | None = None):
    db = require_database()
    filters = {}
    if status_filter == "pending":
        filters["approved"] = False
    elif status_filter == "approved":
        filters["approved"] = True
    return [serialize_doc(r) async for r in db.reviews.find(filters).sort("created_at", -1)]


@router.put("/reviews/{review_id}")
async def admin_update_review(review_id: str, payload: ReviewUpdateIn):
    db = require_database()
    oid = parse_oid(review_id)
    res = await db.reviews.find_one_and_update(
        {"_id": oid},
        {"$set": {"approved": payload.approved, "updated_at": datetime.now(timezone.utc)}},
        return_document=True,
    )
    if not res:
        raise HTTPException(status_code=404, detail="Review not found.")
    return serialize_doc(res)


@router.delete("/reviews/{review_id}")
async def admin_delete_review(review_id: str):
    db = require_database()
    res = await db.reviews.delete_one({"_id": parse_oid(review_id)})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Review not found.")
    return {"deleted": True, "id": review_id}


# ─── AI Knowledge Base CRUD ───────────────────────────────────────────────────

@router.get("/knowledge")
async def admin_list_knowledge(q: str | None = None):
    db = require_database()
    filters = {}
    if q:
        filters["$or"] = [{k: {"$regex": q, "$options": "i"}} for k in ("title", "category", "answer")]
    return [serialize_doc(r) async for r in db.knowledge.find(filters).sort("updated_at", -1)]


@router.post("/knowledge", status_code=201)
async def create_knowledge(payload: KnowledgeIn):
    db = require_database()
    now = datetime.now(timezone.utc)
    doc = {**payload.model_dump(), "lastReviewed": now.date().isoformat(), "created_at": now, "updated_at": now}
    res = await db.knowledge.insert_one(doc)
    doc["_id"] = res.inserted_id
    return serialize_doc(doc)


@router.put("/knowledge/{entry_id}")
async def update_knowledge(entry_id: str, payload: KnowledgeIn):
    db = require_database()
    oid = parse_oid(entry_id)
    now = datetime.now(timezone.utc)
    res = await db.knowledge.find_one_and_update(
        {"_id": oid},
        {"$set": {**payload.model_dump(), "lastReviewed": now.date().isoformat(), "updated_at": now}},
        return_document=True,
    )
    if not res:
        raise HTTPException(status_code=404, detail="Knowledge entry not found.")
    return serialize_doc(res)


@router.delete("/knowledge/{entry_id}")
async def delete_knowledge(entry_id: str):
    db = require_database()
    res = await db.knowledge.delete_one({"_id": parse_oid(entry_id)})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Knowledge entry not found.")
    return {"deleted": True, "id": entry_id}


# ─── Website Settings ─────────────────────────────────────────────────────────

@router.get("/settings")
async def admin_get_settings():
    db = require_database()
    doc = await db.settings.find_one({"key": "site"})
    return serialize_doc(doc) if doc else {}


@router.put("/settings")
async def admin_update_settings(payload: SettingsIn):
    db = require_database()
    doc = {**payload.model_dump(), "key": "site", "updated_at": datetime.now(timezone.utc)}
    res = await db.settings.find_one_and_update(
        {"key": "site"},
        {"$set": doc},
        upsert=True,
        return_document=True,
    )
    return serialize_doc(res)
