from datetime import datetime
from typing import List, Optional
from uuid import UUID

from pydantic import BaseModel, Field


class RosterCreate(BaseModel):
    creator_user_id: Optional[UUID] = None
    creator_name: str = Field(..., min_length=2, max_length=150)
    handle: str = Field(..., min_length=1, max_length=120)
    email: Optional[str] = None
    primary_platform: str = "youtube"
    niche: Optional[str] = None
    followers_count: int = Field(default=0, ge=0)
    avg_engagement_rate: float = Field(default=0.0, ge=0)
    base_rate: float = Field(default=0.0, ge=0)
    commission_pct: float = Field(default=15.0, ge=0, le=100)
    status: str = "active"
    notes: Optional[str] = None


class RosterUpdate(BaseModel):
    creator_name: Optional[str] = None
    handle: Optional[str] = None
    email: Optional[str] = None
    primary_platform: Optional[str] = None
    niche: Optional[str] = None
    followers_count: Optional[int] = Field(default=None, ge=0)
    avg_engagement_rate: Optional[float] = Field(default=None, ge=0)
    base_rate: Optional[float] = Field(default=None, ge=0)
    commission_pct: Optional[float] = Field(default=None, ge=0, le=100)
    status: Optional[str] = None
    notes: Optional[str] = None


class RosterOut(BaseModel):
    id: int
    agency_id: UUID
    creator_user_id: Optional[UUID] = None
    creator_name: str
    handle: str
    email: Optional[str] = None
    primary_platform: str
    niche: Optional[str] = None
    followers_count: int
    avg_engagement_rate: float
    base_rate: float
    commission_pct: float
    status: str
    notes: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class RosterSummaryKPIs(BaseModel):
    total_creators: int
    active_creators: int
    combined_reach: int
    avg_engagement_rate: float


class RosterListResponse(BaseModel):
    kpis: RosterSummaryKPIs
    items: List[RosterOut]
