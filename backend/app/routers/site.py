from fastapi import APIRouter
from ..db import get_db

router = APIRouter(prefix="/api/site", tags=["site"])

@router.get("/home")
async def get_home():
    db=get_db()
    doc = await db.site.find_one({"_id":"home"}) or {}
    return doc.get("data", {})
