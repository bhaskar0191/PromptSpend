import html
import secrets
from decimal import Decimal
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import Response
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.report import Report
from app.models.workload import Workload
from app.schemas.report import ReportCreate, ReportResponse
from pydantic import BaseModel


router = APIRouter(prefix="/api/reports", tags=["reports"])


class PublicWorkload(BaseModel):
    provider: str | None = None
    model: str | None = None
    requests_month: int | None = None
    input_tokens: int | None = None
    output_tokens: int | None = None


class PublicReportResponse(BaseModel):
    share_id: str
    total_current_cost: Decimal | None = None
    total_optimized_cost: Decimal | None = None
    annual_savings: Decimal | None = None
    workloads: list[PublicWorkload]


@router.post("", response_model=ReportResponse, status_code=status.HTTP_201_CREATED)
def create_report(payload: ReportCreate, db: Session = Depends(get_db)) -> Report:
    share_id = payload.share_id or secrets.token_urlsafe(10)
    payload_data = payload.model_dump(exclude={"share_id"})
    report = Report(id=str(uuid4()), **payload_data, share_id=share_id)
    db.add(report)
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A report with this share_id already exists",
        ) from exc
    db.refresh(report)
    return report


@router.get("/public/{share_id}", response_model=PublicReportResponse)
def get_public_report(share_id: str, db: Session = Depends(get_db)):
    report = db.query(Report).filter(Report.share_id == share_id).first()
    if not report:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Report not found")

    workloads = [
        PublicWorkload(
            provider=workload.provider,
            model=workload.model,
            requests_month=workload.requests_month,
            input_tokens=workload.input_tokens,
            output_tokens=workload.output_tokens,
        )
        for workload in db.query(Workload).filter(Workload.report_id == report.id).all()
    ]
    return PublicReportResponse(
        share_id=report.share_id,
        total_current_cost=report.total_current_cost,
        total_optimized_cost=report.total_optimized_cost,
        annual_savings=report.annual_savings,
        workloads=workloads,
    )


@router.get("/public/{share_id}/og.svg")
def get_report_og_image(share_id: str, db: Session = Depends(get_db)):
    report = db.query(Report).filter(Report.share_id == share_id).first()
    if not report:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Report not found")

    savings = float(report.annual_savings or 0)
    savings_label = f"${savings:,.0f}"
    workload_count = db.query(Workload).filter(Workload.report_id == report.id).count()

    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
      <rect width="1200" height="630" fill="#f7f9f7"/>
      <circle cx="1080" cy="90" r="220" fill="#d1fae5"/>
      <rect x="70" y="70" width="1060" height="490" rx="32" fill="#ffffff" stroke="#e2e8f0" stroke-width="3"/>
      <text x="125" y="155" fill="#059669" font-family="Arial, sans-serif" font-size="28" font-weight="700" letter-spacing="3">PROMPTSPEND</text>
      <text x="125" y="290" fill="#0f172a" font-family="Arial, sans-serif" font-size="88" font-weight="800">{html.escape(savings_label)}</text>
      <text x="125" y="355" fill="#475569" font-family="Arial, sans-serif" font-size="34">projected annual savings</text>
      <rect x="125" y="410" width="950" height="2" fill="#e2e8f0"/>
      <text x="125" y="480" fill="#0f172a" font-family="Arial, sans-serif" font-size="30" font-weight="700">{workload_count} workload{"s" if workload_count != 1 else ""}</text>
      <text x="1075" y="480" fill="#059669" font-family="Arial, sans-serif" font-size="30" font-weight="700" text-anchor="end">AI cost intelligence</text>
    </svg>"""
    return Response(content=svg, media_type="image/svg+xml")