import os
from sqlalchemy import Column, Integer, String, Text, create_engine
from sqlalchemy.orm import sessionmaker
from typing import List, Optional

# Database configuration
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./sqlite.db")
engine = create_engine(DATABASE_URL, echo=False, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# SQLAlchemy base for model definitions
Base = __import__("sqlalchemy.orm"). declarative_base()

# Dependency for getting DB session (generator-based)
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()