from fastapi import APIRouter, HTTPException
from datetime import datetime
from pymongo import ReturnDocument
from ..db import get_db
from ..schemas import NotificationOut
from ..utils import oid_str, to_object_id

router = APIRouter(prefix="/api/notifications", tags=["notifications"])

def _doc_to_out(doc) -> NotificationOut:
    return NotificationOut(
        id=oid_str(doc["_id"]),
        title=doc.get("title",""),
        body=doc.get("body",""),
        read=bool(doc.get("read", False)),
        createdAt=doc.get("createdAt",""),
    )

@router.get("", response_model=list[NotificationOut])
async def get_notifications():
    db=get_db()
    docs=await db.notifications.find({}).sort("createdAt",-1).to_list(length=200)
    return [_doc_to_out(d) for d in docs]

@router.post("/{notification_id}/read")
async def mark_notification_read(notification_id: str):
    db=get_db()
    try:
        oid=to_object_id(notification_id)
    except Exception:
        raise HTTPException(status_code=404, detail="Notification not found")
    updated = await db.notifications.find_one_and_update(
        {"_id": oid},
        {"$set": {"read": True}},
        return_document=ReturnDocument.AFTER
    )
    if not updated:
        raise HTTPException(status_code=404, detail="Notification not found")
    return {"ok": True}
