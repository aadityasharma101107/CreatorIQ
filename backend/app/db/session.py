# from typing import Generator

# from sqlalchemy import create_engine
# from sqlalchemy.orm import Session, sessionmaker

# from app.core.config import settings

# # Create PostgreSQL SQLAlchemy engine
# engine = create_engine(
#     settings.POSTGRES_URL,
#     pool_pre_ping=True,
#     pool_size=10,
#     max_overflow=20,
# )

# # Session factory bound to the PostgreSQL engine
# SessionLocal = sessionmaker(
#     autocommit=False,
#     autoflush=False,
#     bind=engine,
# )


# def get_db() -> Generator[Session, None, None]:
#     """FastAPI dependency that provides a database session per request."""
#     db = SessionLocal()
#     try:
#         yield db
#     finally:
#         db.close()

# upper one is for postgresql and below one is for sqlite test purpose

from typing import Generator
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker
from app.core.config import settings

is_sqlite = settings.POSTGRES_URL.startswith("sqlite")

engine = create_engine(
    settings.POSTGRES_URL,
    # connect_args={"check_same_thread": False} if is_sqlite else {},
    pool_pre_ping=True,
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()