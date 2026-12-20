from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class LeadCreate(BaseModel):
    report_id: Optional[str] = Field(default=None, max_length=36)
    email: Optional[EmailStr] = None
    company_name: Optional[str] = None
    role: Optional[str] = None
    spend_band: Optional[str] = None


class LeadResponse(LeadCreate):
    model_config = ConfigDict(from_attributes=True)

    id: str = Field(max_length=36)
    created_at: datetime