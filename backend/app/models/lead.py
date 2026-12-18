from datetime import datetime

from sqlalchemy import CHAR, Column, ForeignKey, TIMESTAMP, Text
from sqlalchemy.orm import relationship

from app.core.database import Base


class Lead(Base):
    __tablename__ = "leads"

    id = Column(CHAR(36), primary_key=True)
    report_id = Column(CHAR(36), ForeignKey("reports.id"), nullable=True)
    email = Column(Text, nullable=True)
    company_name = Column(Text, nullable=True)
    role = Column(Text, nullable=True)
    spend_band = Column(Text, nullable=True)
    created_at = Column(TIMESTAMP, nullable=True, default=datetime.utcnow)

    report = relationship("Report", back_populates="leads")