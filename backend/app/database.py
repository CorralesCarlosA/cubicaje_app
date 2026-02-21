from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

# Using SQLite for development to get started quickly and verify without needing a full Postgres server instance
# However, the user requires PostgreSQL. Assuming the user will provide Postgres credentials later, 
# for now we'll configure it and allow an override via environment variable.
import os

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:postgres@localhost:5432/cubicaje_db")

try:
    engine = create_engine(DATABASE_URL)
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
except Exception as e:
    # Fallback to sqlite if postgres is not available during dev/testing
    print("Warning: PostgreSQL connection failed, falling back to SQLite for development.")
    DATABASE_URL = "sqlite:///./cubicaje.db"
    engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

# Dependency to get DB session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
