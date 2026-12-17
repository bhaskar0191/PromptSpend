from sqlalchemy import BigInteger, CHAR, Column, ForeignKey, Integer, Text
from sqlalchemy.orm import relationship

from app.core.database import Base


class Workload(Base):
    __tablename__ = "workloads"

    id = Column(CHAR(36), primary_key=True)
    report_id = Column(CHAR(36), ForeignKey("reports.id"), nullable=True)
    provider = Column(Text, nullable=True)
    model = Column(Text, nullable=True)
    requests_month = Column(BigInteger, nullable=True)
    input_tokens = Column(Integer, nullable=True)
    output_tokens = Column(Integer, nullable=True)
    task_type = Column(Text, nullable=True)

    report = relationship("Report", back_populates="workloads")