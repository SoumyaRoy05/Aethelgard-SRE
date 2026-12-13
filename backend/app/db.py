import os
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

# PostgreSQL connection string (override with DATABASE_URL in .env or Docker)
DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql+psycopg://postgres:postgres@localhost:5432/aethelgard",
)

# Core SQLAlchemy engine managing the PostgreSQL connection pool
engine = create_engine(DATABASE_URL, pool_pre_ping=True)

# Factory that creates a new database session for each API request
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


# Base class that all ORM table models (in models.py) will inherit from
class Base(DeclarativeBase):
    pass


# FastAPI dependency that opens a DB session for a request and closes it afterward
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
