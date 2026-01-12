from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .settings import settings
from .routers import health, bootstrap, ideas, categories, notifications, me, site

app = FastAPI(
    title="Innovation Hub API",
    version="1.0.0",
)

# =========================
# CORS (FIXED PROPERLY)
# =========================

if settings.cors_origins.strip() == "*":
    # When allowing all origins, credentials MUST be False
    allow_origins = ["*"]
    allow_credentials = False
else:
    allow_origins = [
        o.strip()
        for o in settings.cors_origins.split(",")
        if o.strip()
    ]
    allow_credentials = True

app.add_middleware(
    CORSMiddleware,
    allow_origins=allow_origins,
    allow_credentials=allow_credentials,
    allow_methods=["*"],
    allow_headers=["*"],
)

# =========================
# Routers
# =========================

app.include_router(health.router)
app.include_router(bootstrap.router)
app.include_router(categories.router)
app.include_router(me.router)
app.include_router(site.router)
app.include_router(notifications.router)
app.include_router(ideas.router)