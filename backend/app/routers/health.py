from fastapi import APIRouter
from ..schemas import HealthOut

router = APIRouter(prefix="/api", tags=["health"])

@router.get("/health", response_model=HealthOut)
async def health():
    return HealthOut(ok=True)
