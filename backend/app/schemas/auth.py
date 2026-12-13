from datetime import datetime
from typing import List, Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, Field

from app.core.permissions import Role
AllowedRole = Literal["creator", "agency", "marketing_team", "admin"]

class RegisterRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120, examples=["Your Full Name"])
    email: EmailStr = Field(..., examples=["creator@example.com"])
    password: str = Field(..., min_length=8, max_length=128, examples=["StrongPass@123"])
    role: AllowedRole = "creator"

class LoginRequest(BaseModel):
    email: EmailStr = Field(..., examples=["creator@example.com"])
    password: str = Field(..., min_length=1, max_length=128)


class UserResponse(BaseModel):
    id: UUID
    full_name: str
    email: EmailStr
    role: Role
    is_active: bool
    permissions: List[str] = []
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse