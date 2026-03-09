# PostgreSQL + pgvector connection
# This is database layer for Linkara AI microservice
# This connecting FastAPI + Agents → PostgreSQL + pgvector

from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
from pgvector.sqlalchemy import Vector
from config.settings import settings
import numpy as np

# Create engine
# This created the main connection object
engine = create_engine(
    settings.DATABASE_URL,
    pool_pre_ping=True, # Check the connection is live before using it
    pool_size=5, # Keeps 5db connections open
    max_overflow=10 # If more users then temporarily open 10 more connections
)

# Each request will create a session instance from this.
# reason: Each API request should have its own DB session
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db():
    """Get database session"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# This runs a raw sql
# Returns one single matching sponsorship listing
def fetch_one(query: str, params: dict = None):
    """Fetch single row"""
    with SessionLocal() as session:
        result = session.execute(text(query), params or {})
        row = result.fetchone()
        session.commit()
        if row:
            return dict(row._mapping)
        return None

# This runs a raw sql
# Returns one mulitple matching sponsorship listing
def fetch_all(query: str, params: dict = None):
    """Fetch all rows"""
    with SessionLocal() as session:
        result = session.execute(text(query), params or {})
        rows = result.fetchall()
        return [dict(row._mapping) for row in rows]

# Used for insert, update, delete
def execute_query(query: str, params: dict = None):
    """Execute insert/update/delete"""
    with SessionLocal() as session:
        result = session.execute(text(query), params or {})
        session.commit()
        return result