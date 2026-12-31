from datetime import datetime
from typing import List, Optional
from uuid import UUID

from pydantic import BaseModel, Field


class AdminSocialAccountItem(BaseModel):
    id: UUID
    platform: str
    handle: str
    display_name: str
    followers_count: int = 0
    is_connected: bool = True
    is_active: bool = False
    last_synced_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class AdminUserSummary(BaseModel):
    id: UUID
    name: str
    email: str
    role: str
    is_active: bool = True
    created_at: Optional[datetime] = None
    connected_platforms_count: int = 0
    social_accounts: List[AdminSocialAccountItem] = Field(default_factory=list)
    revenue_entries_count: int = 0
    total_revenue_amount: float = 0.0


class AdminRoleCount(BaseModel):
    role: str
    label: str
    count: int


class AdminPlatformCount(BaseModel):
    platform: str
    count: int
    total_followers: int = 0


class AdminKpis(BaseModel):
    total_users: int
    creators_count: int
    agencies_count: int
    marketing_teams_count: int
    admins_count: int
    total_connected_accounts: int
    total_revenue_tracked: float


class AdminDashboardResponse(BaseModel):
    kpis: AdminKpis
    users_by_role: List[AdminRoleCount]
    accounts_by_platform: List[AdminPlatformCount]
    users: List[AdminUserSummary]
