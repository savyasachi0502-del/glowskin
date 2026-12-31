from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from ..database import get_database

router = APIRouter()
class RoutineIn(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    time_of_day: str = Field(pattern="^(morning|evening)$")
    steps: list[str] = Field(min_length=1, max_length=20)
    user_id: str = "guest"

@router.post("")
async def save_routine(payload: RoutineIn):
    db = get_database()
    if db is None:
        raise HTTPException(status_code=503, detail="MongoDB is not connected. Start MongoDB to save routines.")
    doc = payload.model_dump()
    doc["updated_at"] = datetime.now(timezone.utc)
    result = await db.routines.update_one({"user_id": doc["user_id"], "time_of_day": doc["time_of_day"]}, {"$set": doc}, upsert=True)
    saved = await db.routines.find_one({"_id": result.upserted_id}) if result.upserted_id else await db.routines.find_one({"user_id": doc["user_id"], "time_of_day": doc["time_of_day"]})
    saved["id"] = str(saved.pop("_id"))
    return saved

@router.get("")
async def list_routines(user_id: str = "guest"):
    db = get_database()
    if db is None:
        return []
    return [{**row, "id": str(row.pop("_id"))} async for row in db.routines.find({"user_id": user_id})]
