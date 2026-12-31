from datetime import date, datetime
from decimal import Decimal
from typing import Any, Dict, List, Optional
from uuid import UUID

from pydantic import BaseModel, Field

from app.models.revenue_entry import RevenueEntryType, RevenueSource, RevenueStatus
from app.models.social_account import Platform


class RevenueEntryCreate(BaseModel):
    platform: Platform
    source: RevenueSource
    title: str = Field(..., min_length=2, max_length=160)
    amount: Decimal = Field(..., gt=0)
    currency: str = Field(default="USD", max_length=10)
    status: RevenueStatus = RevenueStatus.CONFIRMED
    transaction_date: date
    social_account_id: Optional[UUID] = None
    creator_user_id: Optional[UUID] = None
    details: Dict[str, Any] = Field(default_factory=dict)
    notes: Optional[str] = None


class RevenueEntryUpdate(BaseModel):
    platform: Optional[Platform] = None
    source: Optional[RevenueSource] = None
    title: Optional[str] = Field(default=None, min_length=2, max_length=160)
    amount: Optional[Decimal] = Field(default=None, gt=0)
    currency: Optional[str] = Field(default=None, max_length=10)
    status: Optional[RevenueStatus] = None
    transaction_date: Optional[date] = None
    social_account_id: Optional[UUID] = None
    creator_user_id: Optional[UUID] = None
    details: Optional[Dict[str, Any]] = None
    notes: Optional[str] = None


class RevenueEntryResponse(BaseModel):
    id: UUID
    user_id: UUID
    creator_user_id: Optional[UUID] = None
    social_account_id: Optional[UUID] = None
    platform: str
    entry_type: RevenueEntryType
    source: RevenueSource
    title: str
    amount: float
    currency: str
    status: RevenueStatus
    transaction_date: date
    details: Dict[str, Any] = Field(default_factory=dict)
    notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class SourceBreakdownItem(BaseModel):
    source: str
    label: str
    amount: float
    percentage: float
    count: int


class PlatformBreakdownItem(BaseModel):
    platform: str
    amount: float
    percentage: float
    count: int


class RevenueTrendPoint(BaseModel):
    date: str
    total: float
    sponsorship: float = 0.0
    ad_revenue: float = 0.0
    affiliate: float = 0.0
    brand_collaboration: float = 0.0
    subscription: float = 0.0


class RevenueKpis(BaseModel):
    total_revenue: float
    paid_revenue: float
    confirmed_revenue: float
    pending_revenue: float
    sponsorship_total: float
    ad_revenue_total: float
    affiliate_total: float
    brand_collab_total: float
    subscription_total: float
    average_rpm: float
    total_monetized_views: int
    total_entries: int
    role_mode: str  # "creator" | "agency" | "marketing_team" | "admin"


class RevenueAnalyticsResponse(BaseModel):
    days: int
    platform: Optional[str] = None
    kpis: RevenueKpis
    source_breakdown: List[SourceBreakdownItem]
    platform_breakdown: List[PlatformBreakdownItem]
    trends: List[RevenueTrendPoint]
    sponsorships: List[RevenueEntryResponse]
    insights: List[str]

