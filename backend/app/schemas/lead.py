from datetime import datetime
from typing import Optional

from pydantic import BaseModel, EmailStr, Field


class LeadCreate(BaseModel):
    report_id: Optional[str] = Field(default=None, max_length=36)
    email: Optional[EmailStr] = None
    company: Optional[str] = None
    role: Optional[str] = None
    spend_band: Optional[str] = None


class LeadResponse(LeadCreate):
    id: str = Field(max_length=36)
    created_at: datetime

    class Config:
        orm_mode = True
        from_attributes = True