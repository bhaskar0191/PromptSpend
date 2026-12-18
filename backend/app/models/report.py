from sqlalchemy import CHAR, Column, Numeric, String, TIMESTAMP, func
from sqlalchemy.orm import relationship

from app.core.database import Base


class Report(Base):
    __tablename__ = "reports"

    id = Column(CHAR(36), primary_key=True)
    share_id = Column(String(255), unique=True, nullable=True)
    total_current_cost = Column(Numeric(10, 2), nullable=True)
    total_optimized_cost = Column(Numeric(10, 2), nullable=True)
    annual_savings = Column(Numeric(10, 2), nullable=True)
    created_at = Column(
        TIMESTAMP, nullable=False, server_default=func.current_timestamp()
    )

    leads = relationship("Lead", back_populates="report")
    workloads = relationship("Workload", back_populates="report")