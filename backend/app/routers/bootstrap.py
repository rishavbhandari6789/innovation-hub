from fastapi import APIRouter
from datetime import datetime
from ..db import get_db
from ..schemas import BootstrapPayload

router = APIRouter(prefix="/api/bootstrap", tags=["bootstrap"])

@router.post("")
async def bootstrap(payload: BootstrapPayload):
    db = get_db()
    # If already bootstrapped (ideas exist), do nothing
    existing = await db.ideas.estimated_document_count()
    if existing > 0:
        return {"ok": True, "skipped": True, "ideas": existing}

    ideas = payload.ideas or []
    notifications = payload.notifications or []
    me = payload.me or {"name":"Guest","role":"User"}
    home = payload.home

    # Insert ideas
    if ideas:
        # Map incoming legacy numeric id to legacyId and ensure defaults
        docs=[]
        for it in ideas:
            d=dict(it)
            if "legacyId" not in d:
                if "id" in d and isinstance(d["id"], int):
                    d["legacyId"]=d["id"]
            d.pop("id", None)  # avoid confusion with mongo _id
            d.setdefault("votes", 0)
            d.setdefault("comments", 0)
            d.setdefault("author", "Anonymous")
            d.setdefault("authorRole","")
            d.setdefault("status","review")
            d.setdefault("tags", [])
            d.setdefault("category","General")
            d.setdefault("priority","Medium")
            d.setdefault("image","")
            d.setdefault("submittedDate", datetime.utcnow().date().isoformat())
            docs.append(d)
        if docs:
            await db.ideas.insert_many(docs)

    # Insert notifications
    if notifications:
        ndocs=[]
        for n in notifications:
            d=dict(n)
            d.pop("id", None)
            d.setdefault("read", False)
            d.setdefault("createdAt", datetime.utcnow().isoformat()+"Z")
            # normalize: allow message field
            if "body" not in d and "message" in d:
                d["body"]=d["message"]
            ndocs.append(d)
        if ndocs:
            await db.notifications.insert_many(ndocs)

    # Store me + home
    await db.site.update_one({"_id":"me"}, {"$set": me}, upsert=True)
    if home is not None:
        await db.site.update_one({"_id":"home"}, {"$set": {"data": home}}, upsert=True)

    return {"ok": True, "skipped": False, "ideas": len(ideas)}
