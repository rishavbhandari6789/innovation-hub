from fastapi import APIRouter, HTTPException
from datetime import datetime
from bson import ObjectId
from pymongo import ReturnDocument
from ..db import get_db
from ..schemas import IdeaCreate, IdeaOut, VoteOut, CommentCreate, CommentOut
from ..utils import oid_str, to_object_id

router = APIRouter(prefix="/api/ideas", tags=["ideas"])

def _idea_doc_to_out(doc) -> IdeaOut:
    return IdeaOut(
        id=oid_str(doc["_id"]),
        title=doc.get("title",""),
        description=doc.get("description",""),
        author=doc.get("author","Anonymous"),
        authorRole=doc.get("authorRole",""),
        votes=int(doc.get("votes",0)),
        comments=int(doc.get("comments",0)),
        status=doc.get("status","review"),
        tags=list(doc.get("tags",[])),
        category=doc.get("category","General"),
        submittedDate=doc.get("submittedDate",""),
        priority=doc.get("priority","Medium"),
        image=doc.get("image",""),
        legacyId=doc.get("legacyId"),
    )

@router.get("", response_model=list[IdeaOut])
async def list_ideas():
    db = get_db()
    cur = db.ideas.find({}).sort("legacyId", 1)
    docs = await cur.to_list(length=1000)
    return [_idea_doc_to_out(d) for d in docs]

@router.get("/{idea_id}", response_model=IdeaOut)
async def get_idea(idea_id: str):
    db = get_db()
    doc = None
    # Allow passing legacy numeric id too
    if idea_id.isdigit():
        doc = await db.ideas.find_one({"legacyId": int(idea_id)})
    if doc is None:
        try:
            doc = await db.ideas.find_one({"_id": to_object_id(idea_id)})
        except Exception:
            doc = None
    if not doc:
        raise HTTPException(status_code=404, detail="Idea not found")
    return _idea_doc_to_out(doc)

@router.post("", response_model=IdeaOut)
async def create_idea(payload: IdeaCreate):
    db = get_db()
    now = datetime.utcnow().date().isoformat()
    doc = payload.model_dump()
    if not doc.get("submittedDate"):
        doc["submittedDate"] = now
    if doc.get("legacyId") is None:
        # assign next legacy id for UI that expects number sometimes
        last = await db.ideas.find_one(sort=[("legacyId",-1)])
        doc["legacyId"] = int(last.get("legacyId", 0) + 1) if last else 1
    doc.setdefault("votes", 0)
    doc.setdefault("comments", 0)
    res = await db.ideas.insert_one(doc)
    saved = await db.ideas.find_one({"_id": res.inserted_id})
    return _idea_doc_to_out(saved)

@router.post("/{idea_id}/vote", response_model=VoteOut)
async def vote_idea(idea_id: str):
    db = get_db()
    filt = None
    if idea_id.isdigit():
        filt = {"legacyId": int(idea_id)}
    else:
        try:
            filt = {"_id": to_object_id(idea_id)}
        except Exception:
            raise HTTPException(status_code=404, detail="Idea not found")
    updated = await db.ideas.find_one_and_update(
        filt,
        {"$inc": {"votes": 1}},
        return_document=ReturnDocument.AFTER
    )
    if not updated:
        raise HTTPException(status_code=404, detail="Idea not found")
    return VoteOut(id=oid_str(updated["_id"]), votes=int(updated.get("votes",0)))

@router.get("/{idea_id}/comments", response_model=list[CommentOut])
async def list_comments(idea_id: str):
    db = get_db()
    # find idea
    idea = None
    if idea_id.isdigit():
        idea = await db.ideas.find_one({"legacyId": int(idea_id)})
    else:
        try:
            idea = await db.ideas.find_one({"_id": to_object_id(idea_id)})
        except Exception:
            idea = None
    if not idea:
        raise HTTPException(status_code=404, detail="Idea not found")

    cur = db.comments.find({"ideaId": oid_str(idea["_id"])}).sort("createdAt", -1)
    docs = await cur.to_list(length=200)
    return [CommentOut(
        id=oid_str(d["_id"]),
        ideaId=d["ideaId"],
        text=d["text"],
        author=d.get("author","Anonymous"),
        createdAt=d["createdAt"],
    ) for d in docs]

@router.post("/{idea_id}/comments", response_model=CommentOut)
async def add_comment(idea_id: str, payload: CommentCreate):
    db = get_db()
    idea = None
    if idea_id.isdigit():
        idea = await db.ideas.find_one({"legacyId": int(idea_id)})
    else:
        try:
            idea = await db.ideas.find_one({"_id": to_object_id(idea_id)})
        except Exception:
            idea = None
    if not idea:
        raise HTTPException(status_code=404, detail="Idea not found")

    now = datetime.utcnow().isoformat() + "Z"
    doc = {
        "ideaId": oid_str(idea["_id"]),
        "text": payload.text,
        "author": payload.author or "Anonymous",
        "createdAt": now,
    }
    res = await db.comments.insert_one(doc)
    # increment idea comment counter
    await db.ideas.update_one({"_id": idea["_id"]}, {"$inc": {"comments": 1}})
    saved = await db.comments.find_one({"_id": res.inserted_id})
    return CommentOut(
        id=oid_str(saved["_id"]),
        ideaId=saved["ideaId"],
        text=saved["text"],
        author=saved.get("author","Anonymous"),
        createdAt=saved["createdAt"],
    )
