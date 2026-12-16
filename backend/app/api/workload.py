from uuid import uuid4

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.workload import Workload
from app.schemas.workload import WorkloadCreate, WorkloadResponse


router = APIRouter(prefix="/api/workloads", tags=["workloads"])


@router.post("", response_model=WorkloadResponse, status_code=status.HTTP_201_CREATED)
def create_workload(
    payload: WorkloadCreate, db: Session = Depends(get_db)
) -> Workload:
    workload = Workload(id=str(uuid4()), **payload.dict())
    db.add(workload)
    db.commit()
    db.refresh(workload)
    return workload