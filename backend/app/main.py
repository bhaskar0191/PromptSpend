import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.ai import router as ai_router
from app.api.auth import router as auth_router
from app.api.leads import router as leads_router
from app.api.reports import router as reports_router
from app.api.workload import router as workload_router
from app.core.database import Base, get_session_factory
from app.models import lead, report, user, workload


app = FastAPI()

cors_origins = [
    origin.strip()
    for origin in os.getenv("CORS_ORIGINS", "").split(",")
    if origin.strip()
]
cors_origins.extend([
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://prompt-spend-sigma.vercel.app"
])

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(dict.fromkeys(cors_origins)),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(ai_router)
app.include_router(auth_router)
app.include_router(leads_router)
app.include_router(reports_router)
app.include_router(workload_router)


@app.on_event("startup")
def create_database_tables() -> None:
    db = get_session_factory()()
    try:
        Base.metadata.create_all(bind=db.get_bind())
    finally:
        db.close()