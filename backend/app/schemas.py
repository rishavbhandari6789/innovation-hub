from pydantic import BaseModel, Field
from typing import List, Optional, Any

class HealthOut(BaseModel):
    ok: bool = True

class CategoryOut(BaseModel):
    name: str
    count: int = 0

class UserOut(BaseModel):
    name: str = "Guest"
    role: str = "User"

class NotificationOut(BaseModel):
    id: str
    title: str
    body: str
    read: bool = False
    createdAt: str = ""

class CommentCreate(BaseModel):
    text: str
    author: Optional[str] = "Anonymous"

class CommentOut(BaseModel):
    id: str
    ideaId: str
    text: str
    author: str
    createdAt: str

class IdeaCreate(BaseModel):
    # Only these are required (matches UI minimal form)
    title: str
    description: str

    # IMPORTANT:
    # Use concrete types + defaults so FastAPI/Pydantic never treats them
    # as required fields (prevents 422 missing-field errors from UI/Swagger).
    author: str = "Anonymous"
    authorRole: str = ""
    status: str = "review"
    tags: List[str] = Field(default_factory=list)
    category: str = "General"
    submittedDate: str = ""
    priority: str = "Medium"
    image: str = ""
    legacyId: Optional[int] = None  # maps old numeric id from static data

class IdeaOut(BaseModel):
    id: str
    title: str
    description: str
    author: str
    authorRole: str
    votes: int = 0
    comments: int = 0
    status: str
    tags: List[str]
    category: str
    submittedDate: str
    priority: str
    image: str
    legacyId: Optional[int] = None

class VoteOut(BaseModel):
    id: str
    votes: int

class BootstrapPayload(BaseModel):
    ideas: List[dict] = Field(default_factory=list)
    categories: List[dict] = Field(default_factory=list)
    notifications: List[dict] = Field(default_factory=list)
    me: Optional[dict] = None
    home: Optional[dict] = None
