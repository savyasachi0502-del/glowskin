"""Idempotent MongoDB seed script for GlowSkin.

Reads ADMIN_EMAIL, ADMIN_PASSWORD, and ADMIN_NAME from environment variables (.env).
Safe to run multiple times: creates missing records without overwriting live edits.
"""
import os
from datetime import datetime, timezone
import bcrypt
from dotenv import load_dotenv
from pymongo import MongoClient

load_dotenv()

MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://127.0.0.1:27017")
MONGODB_DATABASE = os.getenv("MONGODB_DATABASE", "glowskin")
ADMIN_NAME = os.getenv("ADMIN_NAME", "GlowSkin Admin")
ADMIN_EMAIL = os.getenv("ADMIN_EMAIL", "admin@glowskin.app").lower().strip()
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "")

if not ADMIN_PASSWORD:
    raise SystemExit("Please set ADMIN_PASSWORD in backend/.env before running seed.py.")

client = MongoClient(MONGODB_URL)
db = client[MONGODB_DATABASE]
now = datetime.now(timezone.utc)

# 1. Admin account
if not db.users.find_one({"email": ADMIN_EMAIL}):
    pw_hash = bcrypt.hashpw(ADMIN_PASSWORD.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")
    db.users.insert_one({
        "name": ADMIN_NAME,
        "email": ADMIN_EMAIL,
        "password_hash": pw_hash,
        "role": "admin",
        "is_active": True,
        "created_at": now,
        "updated_at": now,
    })
    print(f"Created admin user: {ADMIN_EMAIL}")
else:
    print(f"Admin user already exists: {ADMIN_EMAIL}")

# 2. Default website settings
db.settings.update_one(
    {"key": "site"},
    {
        "$setOnInsert": {
            "key": "site",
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
            "updated_at": now,
        }
    },
    upsert=True,
)

# 3. Default categories
default_categories = [
    {"name": "Cleanser", "kind": "product", "slug": "product-cleanser", "description": "Gentle daily washes"},
    {"name": "Serum", "kind": "product", "slug": "product-serum", "description": "Targeted treatments"},
    {"name": "Moisturizer", "kind": "product", "slug": "product-moisturizer", "description": "Barrier hydration"},
    {"name": "Sunscreen", "kind": "product", "slug": "product-sunscreen", "description": "Daily UV protection"},
    {"name": "Acne", "kind": "concern", "slug": "concern-acne", "description": "Gentle balance"},
    {"name": "Dryness", "kind": "concern", "slug": "concern-dryness", "description": "Lasting hydration"},
    {"name": "Actives", "kind": "ingredient", "slug": "ingredient-actives", "description": "Targeted ingredients"},
    {"name": "Hydrators", "kind": "ingredient", "slug": "ingredient-hydrators", "description": "Moisture magnets"},
]
for cat in default_categories:
    db.categories.update_one(
        {"slug": cat["slug"]},
        {"$setOnInsert": {**cat, "created_at": now}},
        upsert=True,
    )

print("Seed completed successfully.")
client.close()
