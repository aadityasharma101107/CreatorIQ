# import uuid
# from datetime import datetime, timezone

# from sqlalchemy import Boolean, Column, DateTime, String
# from sqlalchemy.dialects.postgresql import UUID

# from app.core.permissions import Role
# from app.db.base import Base


# class User(Base):
#     __tablename__ = "users"

#     id = Column(
#         UUID(as_uuid=True),
#         primary_key=True,
#         default=uuid.uuid4,
#         index=True,
#     )
#     full_name = Column(String(120), nullable=False)
#     email = Column(String(255), unique=True, index=True, nullable=False)
#     hashed_password = Column(String(255), nullable=True)

#     # RBAC role column (defaults to 'creator'; supports future roles without migration)
#     role = Column(
#         String(50),
#         nullable=False,
#         default=Role.CREATOR.value,
#         index=True,
#     )

#     is_active = Column(Boolean, default=True, nullable=False)
#     created_at = Column(
#         DateTime(timezone=True),
#         default=lambda: datetime.now(timezone.utc),
#         nullable=False,
#     )
#     updated_at = Column(
#         DateTime(timezone=True),
#         default=lambda: datetime.now(timezone.utc),
#         onupdate=lambda: datetime.now(timezone.utc),
#         nullable=False,
#     )

# uppper one is for postgresql and below is for sqlite for test purpose

from app.db.base import Base
import uuid
from datetime import datetime, timezone
from sqlalchemy import Boolean, Column, DateTime, String, Uuid
from app.core.permissions import Role


class User(Base):
    __tablename__ = "users"

    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    full_name = Column(String(120), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=True)
    role = Column(String(50), nullable=False, default=Role.CREATOR.value, index=True)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)