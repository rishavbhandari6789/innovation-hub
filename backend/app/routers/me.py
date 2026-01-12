from fastapi import APIRouter
from ..db import get_db
from ..schemas import UserOut

router = APIRouter(prefix="/api/me", tags=["me"])

@router.get("", response_model=UserOut)
async def get_me():
    db = get_db()
    doc = await db.site.find_one({"_id": "me"}) or {}
    return UserOut(name=doc.get("name","Guest"), role=doc.get("role","User"))
