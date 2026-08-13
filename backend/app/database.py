import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
import chromadb
from dotenv import load_dotenv

load_dotenv()

# SQLite setup
SQLITE_URL = "sqlite:///./think9.db"

engine = create_engine(
    SQLITE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# ChromaDB setup
chroma_client = chromadb.PersistentClient(path="./chroma_db")