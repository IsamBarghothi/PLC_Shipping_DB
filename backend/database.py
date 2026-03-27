from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Format: postgresql://username:password@localhost:5432/database_name
SQLALCHEMY_DATABASE_URL = "postgresql://postgres:admin@localhost:5432/plc_shipping"

# The engine is the actual connection to the database
engine = create_engine(SQLALCHEMY_DATABASE_URL)

# SessionLocal is what we will use to talk to the database later
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Dependency for FastAPI endpoints: opens and closes DB session

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
