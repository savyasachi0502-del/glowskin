from fastapi import APIRouter
from ..auth import serialize_doc
from ..database import require_database

router = APIRouter()


@router.get("")
async def list_articles(q: str | None = None, category: str | None = None):
    db = require_database()
    filters: dict = {"status": "published"}
    if q:
        filters["$or"] = [
            {key: {"$regex": q, "$options": "i"}}
            for key in ("title", "tag", "summary")
        ]
    if category and category.lower() != "all":
        filters["tag"] = {"$regex": f"^{category}$", "$options": "i"}

    cursor = db.articles.find(filters).sort("created_at", -1)
    return [serialize_doc(row) async for row in cursor]
