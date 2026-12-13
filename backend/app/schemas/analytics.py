from datetime import date, datetime
from typing import List, Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.models.social_account import Platform


class ConnectAccountRequest(BaseModel):
    handle: str = Field(..., min_length=2, max_length=120, examples=["@sharma_aaditya"])
    display_name: Optional[str] = Field(
        default=None,
        max_length=150,
        examples=["Aaditya Sharma"],
    )
    platform_account_id: Optional[str] = Field(
        default=None,
        max_length=128,
        examples=["UC_channel_2_id"],
    )


class SocialAccountResponse(BaseModel):
    id: Optional[UUID] = None
    platform: Platform
    platform_account_id: Optional[str] = None
    handle: Optional[str] = None
    display_name: Optional[str] = None
    followers_count: int = 0
    is_connected: bool = False
    last_synced_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class KpiSummary(BaseModel):
    total_views: int
    views_change_pct: float
    avg_engagement_rate: float
    engagement_change_pct: float
    followers_gained: int
    followers_change_pct: float
    total_watch_time_hours: float
    total_interactions: int


class DailyTrendPoint(BaseModel):
    date: date
    views: int
    engagements: int
    followers_gained: int


class ContentTypeBreakdown(BaseModel):
    content_type: str
    count: int
    total_views: int
    avg_engagement_rate: float


class ContentItemResponse(BaseModel):
    id: UUID
    platform: Platform
    title: str
    content_type: str
    published_at: datetime
    views: int
    likes: int
    comments: int
    shares: int
    watch_time_hours: float
    engagement_rate: float

    model_config = ConfigDict(from_attributes=True)


class PlatformAnalyticsResponse(BaseModel):
    platform: Platform
    range_days: int
    account: SocialAccountResponse
    kpis: KpiSummary
    trend: List[DailyTrendPoint]
    content_breakdown: List[ContentTypeBreakdown]
    top_content: List[ContentItemResponse]


class PlatformComparisonItem(BaseModel):
    platform: Platform
    is_connected: bool
    handle: Optional[str] = None
    followers_count: int
    total_views: int
    avg_engagement_rate: float
    total_interactions: int


class AllPlatformsOverviewResponse(BaseModel):
    range_days: int
    connected_count: int
    total_followers: int
    total_views: int
    avg_engagement_rate: float
    total_interactions: int
    platforms: List[PlatformComparisonItem]
    combined_trend: List[DailyTrendPoint]


class AgeGroupItem(BaseModel):
    age_group: str = Field(..., examples=["18-24"])
    audience_count: int = Field(..., ge=0)
    percentage: float = Field(..., ge=0.0, le=100.0)


class GenderSplitItem(BaseModel):
    gender: str = Field(..., examples=["Female", "Male", "Other"])
    audience_count: int = Field(..., ge=0)
    percentage: float = Field(..., ge=0.0, le=100.0)


class GeographyItem(BaseModel):
    country: str = Field(..., examples=["India", "United States"])
    audience_count: int = Field(..., ge=0)
    percentage: float = Field(..., ge=0.0, le=100.0)


class PeakHourItem(BaseModel):
    hour_slot: str = Field(..., examples=["18:00", "21:00"])
    active_users: int = Field(..., ge=0)
    engagement_score: float = Field(..., ge=0.0)


class DeviceUsageItem(BaseModel):
    device: str = Field(..., examples=["Mobile", "Desktop", "Tablet"])
    audience_count: int = Field(..., ge=0)
    percentage: float = Field(..., ge=0.0, le=100.0)


class AudienceSummaryHighlights(BaseModel):
    dominant_age_group: str
    dominant_gender: str
    top_country: str
    peak_active_window: str
    primary_device: str
    total_sampled_audience: int


class AudienceBreakdownResponse(BaseModel):
    platform: Platform
    range_days: int
    summary: AudienceSummaryHighlights
    age_groups: List[AgeGroupItem]
    gender_split: List[GenderSplitItem]
    top_geographies: List[GeographyItem]
    peak_active_hours: List[PeakHourItem]
    device_usage: List[DeviceUsageItem]

    model_config = ConfigDict(from_attributes=True)



# ==============================================================================
# Growth & Trend Analysis Module Schemas
# ==============================================================================


class GrowthSummaryKpis(BaseModel):
    daily_follower_velocity: float = Field(..., examples=[42.5])
    follower_growth_pct: float = Field(..., examples=[14.2])
    predicted_30d_reach: int = Field(..., ge=0)
    projected_30d_followers: int = Field(..., ge=0)
    reach_momentum_pct: float = Field(..., examples=[18.6])
    breakout_days_count: int = Field(..., ge=0)


class ForecastPoint(BaseModel):
    date: date
    actual_views: Optional[int] = None
    predicted_views: Optional[int] = None
    views_upper: Optional[int] = None
    views_lower: Optional[int] = None
    actual_followers: Optional[int] = None
    predicted_followers: Optional[int] = None
    is_forecast: bool = False


class TrendSpikeItem(BaseModel):
    date: date
    metric_label: str = Field(..., examples=["Views Surge", "Engagement Spike"])
    value: int = Field(..., ge=0)
    multiplier_vs_avg: float = Field(..., examples=[2.1])
    driver_title: str


class HashtagPerformanceItem(BaseModel):
    hashtag: str = Field(..., examples=["#FastAPI"])
    post_count: int = Field(..., ge=1)
    total_reach: int = Field(..., ge=0)
    avg_engagement_rate: float = Field(..., ge=0.0)
    growth_pct: float
    trend_status: str = Field(..., examples=["Rising", "Stable", "Saturated"])


class ContentGrowthItem(BaseModel):
    content_type: str = Field(..., examples=["Reel", "Short", "Carousel"])
    recent_avg_views: int = Field(..., ge=0)
    previous_avg_views: int = Field(..., ge=0)
    growth_pct: float
    momentum_label: str = Field(..., examples=["Accelerating", "Steady", "Cooling"])


class GrowthTrendResponse(BaseModel):
    platform: Platform
    range_days: int
    forecast_days: int = 14
    kpis: GrowthSummaryKpis
    forecast_series: List[ForecastPoint]
    trend_spikes: List[TrendSpikeItem]
    hashtags: List[HashtagPerformanceItem]
    content_growth: List[ContentGrowthItem]

    model_config = ConfigDict(from_attributes=True)