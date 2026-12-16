from datetime import datetime
from decimal import Decimal
from typing import Optional

from pydantic import BaseModel, Field


class ReportCreate(BaseModel):
    share_id: Optional[str] = Field(default=None, max_length=255)
    current_cost: Optional[Decimal] = Field(
        default=None, max_digits=10, decimal_places=2
    )
    optimized_cost: Optional[Decimal] = Field(
        default=None, max_digits=10, decimal_places=2
    )
    annual_savings: Optional[Decimal] = Field(
        default=None, max_digits=10, decimal_places=2
    )


class ReportResponse(ReportCreate):
    id: str = Field(max_length=36)
    created_at: datetime

    class Config:
        orm_mode = True
        from_attributes = True