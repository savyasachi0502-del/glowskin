import os
from fastapi import HTTPException
from motor.motor_asyncio import AsyncIOMotorClient

MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://127.0.0.1:27017")
MONGODB_DATABASE = os.getenv("MONGODB_DATABASE", "glowskin")

client: AsyncIOMotorClient | None = None
database = None


async def connect_to_mongo():
    global client, database
    client = AsyncIOMotorClient(MONGODB_URL, serverSelectionTimeoutMS=3000)
    database = client[MONGODB_DATABASE]
    try:
        await client.admin.command("ping")
        # Ensure unique indexes for data integrity
        await database.users.create_index("email", unique=True)
        await database.products.create_index("slug", unique=True)
        await database.categories.create_index("slug", unique=True)
        await database.ingredients.create_index("slug", unique=True)
        await database.articles.create_index("slug", unique=True)
        print(f"Connected to MongoDB database: {MONGODB_DATABASE}")
    except Exception as exc:
        print(f"MongoDB is not available yet: {exc}")
        client = None
        database = None


async def close_mongo_connection():
    global client, database
    if client is not None:
        client.close()
        client = None
        database = None


def get_database():
    return database


def require_database():
    if database is None:
        raise HTTPException(
            status_code=503,
            detail="Database is not connected. Start MongoDB and configure MONGODB_URL.",
        )
    return database
