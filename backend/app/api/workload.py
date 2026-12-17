from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.workload import Workload
from app.models.report import Report
from app.schemas.workload import WorkloadCreate, WorkloadResponse


router = APIRouter(prefix="/api/workloads", tags=["workloads"])


@router.post("", response_model=WorkloadResponse, status_code=status.HTTP_201_CREATED)
def create_workload(
    payload: WorkloadCreate, db: Session = Depends(get_db)
) -> Workload:
    if payload.report_id:
        report = db.query(Report).filter(Report.id == payload.report_id).first()
        if not report:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Report not found",
            )
    workload = Workload(id=str(uuid4()), **payload.dict())
    db.add(workload)
    db.commit()
    db.refresh(workload)
    return workload