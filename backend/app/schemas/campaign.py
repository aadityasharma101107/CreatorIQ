from datetime import date, datetime
from typing import List, Optional
from uuid import UUID

from pydantic import BaseModel, Field


class CampaignCreatorCreate(BaseModel):
    creator_user_id: Optional[UUID] = None
    creator_name: str = Field(..., min_length=2, max_length=150)
    platform: str = "youtube"
    deliverable: str = Field(..., min_length=2, max_length=200)
    fee: float = Field(default=0.0, ge=0)
    status: str = "invited"


class CampaignCreatorUpdate(BaseModel):
    deliverable: Optional[str] = None
    fee: Optional[float] = Field(default=None, ge=0)
    status: Optional[str] = None


class CampaignCreatorOut(BaseModel):
    id: int
    campaign_id: int
    creator_user_id: Optional[UUID] = None
    creator_name: str
    platform: str
    deliverable: str
    fee: float
    status: str
    created_at: datetime

    model_config = {"from_attributes": True}


class CampaignCreate(BaseModel):
    title: str = Field(..., min_length=2, max_length=200)
    brand_name: str = Field(..., min_length=2, max_length=150)
    objective: str = "awareness"
    platform: str = "all"
    budget: float = Field(default=0.0, ge=0)
    spent: float = Field(default=0.0, ge=0)
    status: str = "draft"
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    notes: Optional[str] = None


class CampaignUpdate(BaseModel):
    title: Optional[str] = None
    brand_name: Optional[str] = None
    objective: Optional[str] = None
    platform: Optional[str] = None
    budget: Optional[float] = Field(default=None, ge=0)
    spent: Optional[float] = Field(default=None, ge=0)
    status: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    notes: Optional[str] = None


class CampaignOut(BaseModel):
    id: int
    owner_id: UUID
    title: str
    brand_name: str
    objective: str
    platform: str
    budget: float
    spent: float
    status: str
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    notes: Optional[str] = None
    created_at: datetime
    creators: List[CampaignCreatorOut] = Field(default_factory=list)

    model_config = {"from_attributes": True}


class CampaignSummaryKPIs(BaseModel):
    active_count: int
    total_campaigns: int
    total_budget: float
    total_spent: float
    remaining_budget: float


class CampaignListResponse(BaseModel):
    kpis: CampaignSummaryKPIs
    items: List[CampaignOut]
