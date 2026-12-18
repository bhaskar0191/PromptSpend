from datetime import datetime
from decimal import Decimal
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


class ReportCreate(BaseModel):
    share_id: Optional[str] = Field(default=None, max_length=255)
    total_current_cost: Optional[Decimal] = Field(
        default=None, max_digits=10, decimal_places=2
    )
    total_optimized_cost: Optional[Decimal] = Field(
        default=None, max_digits=10, decimal_places=2
    )
    annual_savings: Optional[Decimal] = Field(
        default=None, max_digits=10, decimal_places=2
    )


class ReportResponse(ReportCreate):
    model_config = ConfigDict(from_attributes=True)

    id: str = Field(max_length=36)
    created_at: datetime