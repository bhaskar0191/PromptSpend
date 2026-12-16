from fastapi import FastAPI

from app.api.ai import router as ai_router
from app.api.leads import router as leads_router
from app.api.reports import router as reports_router
from app.api.workload import router as workload_router


app = FastAPI()
app.include_router(ai_router)
app.include_router(leads_router)
app.include_router(reports_router)
app.include_router(workload_router)