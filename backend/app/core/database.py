import os
from functools import lru_cache
from pathlib import Path
from typing import Generator

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.engine import URL
from sqlalchemy.orm import Session, declarative_base, sessionmaker


load_dotenv(Path(__file__).resolve().parents[2] / ".env")

Base = declarative_base()


@lru_cache
def get_session_factory():
    database_url = os.getenv("DATABASE_URL")

    if database_url:
        if database_url.startswith("postgres://"):
            database_url = database_url.replace(
                "postgres://",
                "postgresql+psycopg://",
                1,
            )
        elif database_url.startswith("postgresql://"):
            database_url = database_url.replace(
                "postgresql://",
                "postgresql+psycopg://",
                1,
            )
        connect_args = (
            {"check_same_thread": False}
            if database_url.startswith("sqlite")
            else {}
        )
        engine = create_engine(database_url, connect_args=connect_args)
    else:
        required = ("DB_HOST", "DB_USER", "DB_PASSWORD", "DB_NAME")
        missing = [key for key in required if key not in os.environ]
        if missing:
            raise RuntimeError(
                "Set DATABASE_URL or configure " + ", ".join(missing)
            )

        host = os.environ["DB_HOST"]
        default_port = 5432 if "supabase" in host.lower() else 3306
        port = int(os.getenv("DB_PORT", str(default_port)))
        dialect = "postgresql+psycopg" if port == 5432 else "mysql+pymysql"
        engine = create_engine(
            URL.create(
                dialect,
                username=os.environ["DB_USER"],
                password=os.environ["DB_PASSWORD"],
                host=os.environ["DB_HOST"],
                port=port,
                database=os.environ["DB_NAME"],
            )
        )

    return sessionmaker(autocommit=False, autoflush=False, bind=engine)


def get_db() -> Generator[Session, None, None]:
    db = get_session_factory()()
    try:
        yield db
    finally:
        db.close()