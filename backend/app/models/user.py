from datetime import datetime

from sqlalchemy import CHAR, Column, String, TIMESTAMP, func

from app.core.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(CHAR(36), primary_key=True)
    name = Column(String(255), nullable=False)
    email = Column(String(255), unique=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    created_at = Column(
        TIMESTAMP, nullable=False, server_default=func.current_timestamp()
    )
