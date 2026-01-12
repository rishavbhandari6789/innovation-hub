from fastapi import APIRouter
from ..db import get_db
from ..schemas import CategoryOut

router = APIRouter(prefix="/api/categories", tags=["categories"])

@router.get("", response_model=list[CategoryOut])
async def get_categories():
    db = get_db()
    pipeline = [
        {"$group": {"_id": "$category", "count": {"$sum": 1}}},
        {"$project": {"_id": 0, "name": "$_id", "count": 1}},
        {"$sort": {"count": -1, "name": 1}},
    ]
    rows = await db.ideas.aggregate(pipeline).to_list(length=200)
    # Ensure General exists
    if not any(r["name"] == "General" for r in rows):
        rows.append({"name": "General", "count": 0})
    return [CategoryOut(**r) for r in rows]
