from typing import Optional
from uuid import UUID

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.api.deps import require_permission
from app.db.session import get_db
from app.models.social_account import Platform
from app.models.user import User
from app.schemas.analytics import (
    AllPlatformsOverviewResponse,
    AudienceBreakdownResponse,
    GrowthTrendResponse,
    PlatformAnalyticsResponse,
)
from app.services.analytics_service import (
    get_all_platforms_overview,
    get_platform_analytics,
    get_platform_audience,
)
from app.services.growth_service import get_platform_growth_trends

router = APIRouter()


@router.get(
    "/overview",
    response_model=AllPlatformsOverviewResponse,
    status_code=status.HTTP_200_OK,
    summary="Get combined cross-platform analytics overview",
)
def read_all_platforms_overview(
    range_days: int = Query(default=30, ge=7, le=90, alias="range"),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_permission("analytics:view")),
) -> AllPlatformsOverviewResponse:
    """Return aggregated followers, views, engagement rate, and comparison metrics across all 6 platforms."""
    return get_all_platforms_overview(
        db=db,
        user_id=current_user.id,
        range_days=range_days,
    )


@router.get(
    "/{platform}",
    response_model=PlatformAnalyticsResponse,
    status_code=status.HTTP_200_OK,
    summary="Get detailed content analytics for a single platform",
)
def read_platform_analytics(
    platform: Platform,
    range_days: int = Query(default=30, ge=7, le=90, alias="range"),
    account_id: Optional[UUID] = Query(
        default=None,
        description="Optional connected account UUID; defaults to the active account on this platform",
    ),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_permission("analytics:view")),
) -> PlatformAnalyticsResponse:
    """Return KPIs, daily time-series trend, content-type breakdown, and top posts for one platform."""
    return get_platform_analytics(
        db=db,
        user_id=current_user.id,
        platform=platform,
        range_days=range_days,
        account_id=account_id,
    )


@router.get(
    "/{platform}/audience",
    response_model=AudienceBreakdownResponse,
    status_code=status.HTTP_200_OK,
    summary="Get deep audience demographics for a single platform",
)
def read_platform_audience(
    platform: Platform,
    range_days: int = Query(default=30, ge=7, le=90, alias="range"),
    account_id: Optional[UUID] = Query(
        default=None,
        description="Optional connected account UUID; defaults to the active account on this platform",
    ),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_permission("analytics:view")),
) -> AudienceBreakdownResponse:
    """Return age distribution, gender split, top geographies, peak active hours, and device usage."""
    return get_platform_audience(
        db=db,
        user_id=current_user.id,
        platform=platform,
        range_days=range_days,
        account_id=account_id,
    )


@router.get(
    "/{platform}/growth",
    response_model=GrowthTrendResponse,
    status_code=status.HTTP_200_OK,
    summary="Get growth monitoring, trend spikes, hashtag insights, and forecasts",
)
def read_platform_growth_trends(
    platform: Platform,
    range_days: int = Query(default=30, ge=7, le=90, alias="range"),
    forecast_days: int = Query(default=14, ge=7, le=30, alias="forecast"),
    account_id: Optional[UUID] = Query(
        default=None,
        description="Optional connected account UUID; defaults to the active account on this platform",
    ),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_permission("analytics:view")),
) -> GrowthTrendResponse:
    """Return growth velocity, breakout spikes, hashtag analysis, reach prediction, and follower forecast."""
    return get_platform_growth_trends(
        db=db,
        user_id=current_user.id,
        platform=platform,
        range_days=range_days,
        forecast_days=forecast_days,
        account_id=account_id,
    )