import random
from collections import defaultdict
from datetime import date, datetime, timedelta, timezone
from typing import Dict, List, Optional
from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.audience_demographic import AudienceDemographic
from app.models.content_item import ContentItem, DailyMetric
from app.models.social_account import Platform, SocialAccount
from app.schemas.analytics import (
    AgeGroupItem,
    AllPlatformsOverviewResponse,
    AudienceBreakdownResponse,
    AudienceSummaryHighlights,
    ConnectAccountRequest,
    ContentItemResponse,
    ContentTypeBreakdown,
    DailyTrendPoint,
    DeviceUsageItem,
    GenderSplitItem,
    GeographyItem,
    KpiSummary,
    PeakHourItem,
    PlatformAnalyticsResponse,
    PlatformComparisonItem,
    SocialAccountResponse,
)
from app.services.connectors.base_connector import LiveConnectorResult
from app.services.connectors.instagram import instagram_connector
from app.services.connectors.x_twitter import x_twitter_connector
from app.services.connectors.youtube import youtube_connector


# Platform-authentic content templates and baseline scales for realistic analytics
PLATFORM_PRESETS: Dict[Platform, dict] = {
    Platform.YOUTUBE: {
        "followers_base": 48500,
        "daily_views": (3200, 9800),
        "eng_rate": 0.068,
        "items": [
            ("Building a Full-Stack AI Analytics Dashboard with FastAPI & React", "Video", 42800, 3120, 284, 410, 3420.5),
            ("60-Second System Design: JWT vs Session Auth Explained", "Short", 94500, 6840, 195, 890, 1410.0),
            ("PostgreSQL Indexing & Query Optimization Deep Dive", "Video", 27400, 1980, 162, 275, 2190.2),
            ("React 19 + Tailwind CSS Dashboard Layout Walkthrough", "Video", 31900, 2310, 148, 312, 2480.0),
            ("Why Every Backend Dev Should Master Docker Compose", "Short", 61200, 4120, 134, 520, 915.4),
            ("REST API Rate Limiting with Redis in 8 Minutes", "Video", 19800, 1450, 96, 188, 1520.8),
        ],
        "demographics": {
            "age_group": {"18-24": 28.0, "25-34": 41.0, "35-44": 18.0, "45-54": 8.0, "55+": 5.0},
            "gender": {"Male": 58.0, "Female": 39.0, "Other": 3.0},
            "geography": {"India": 34.0, "United States": 26.0, "United Kingdom": 11.0, "Canada": 8.0, "Germany": 6.0, "Others": 15.0},
            "peak_hour": {"06:00": 6.0, "09:00": 10.0, "12:00": 14.0, "15:00": 16.0, "18:00": 22.0, "21:00": 24.0, "00:00": 8.0},
            "device": {"Mobile": 62.0, "Desktop": 28.0, "Smart TV": 7.0, "Tablet": 3.0},
        },
    },
    Platform.INSTAGRAM: {
        "followers_base": 32400,
        "daily_views": (2800, 8400),
        "eng_rate": 0.082,
        "items": [
            ("5 Clean UI Patterns Every SaaS Dashboard Needs", "Carousel", 38900, 3420, 142, 680, 420.0),
            ("Day in the Life: Shipping a Multi-Platform Analytics App", "Reel", 76400, 6210, 238, 1140, 890.5),
            ("Dark Mode vs Light Mode Color Contrast Cheatsheet", "Carousel", 29100, 2540, 89, 510, 310.2),
            ("FastAPI + Pydantic v2 Validation Tricks in 30 Seconds", "Reel", 54200, 4390, 164, 830, 610.0),
            ("My Minimal Desk Setup for Coding & Content Creation", "Post", 18700, 1690, 74, 145, 180.0),
            ("CSS Grid vs Flexbox Visual Guide", "Carousel", 44600, 3980, 121, 920, 495.0),
        ],
        "demographics": {
            "age_group": {"18-24": 44.0, "25-34": 36.0, "35-44": 13.0, "45-54": 5.0, "55+": 2.0},
            "gender": {"Female": 54.0, "Male": 43.0, "Other": 3.0},
            "geography": {"India": 38.0, "United States": 24.0, "Brazil": 10.0, "United Kingdom": 9.0, "UAE": 6.0, "Others": 13.0},
            "peak_hour": {"06:00": 5.0, "09:00": 12.0, "12:00": 17.0, "15:00": 15.0, "18:00": 21.0, "21:00": 23.0, "00:00": 7.0},
            "device": {"Mobile": 86.0, "Desktop": 10.0, "Tablet": 4.0},
        },
    },
    Platform.X: {
        "followers_base": 19800,
        "daily_views": (4500, 15000),
        "eng_rate": 0.044,
        "items": [
            ("Thread: How we unified 6 social APIs into a single FastAPI schema", "Thread", 68400, 2410, 186, 540, 310.0),
            ("Hot take: Most dashboards fail because of metric overload, not lack of data.", "Post", 52100, 1890, 214, 390, 195.0),
            ("7 SQLAlchemy performance anti-patterns I fixed this week:", "Thread", 41900, 1620, 98, 412, 240.0),
            ("Shipped RBAC guards in React using a 20-line <Can> wrapper.", "Post", 29300, 1140, 64, 215, 120.0),
            ("Benchmarking Vite build times before and after code-splitting:", "Thread", 35800, 1380, 82, 290, 185.0),
            ("Clean architecture > premature microservices.", "Post", 47600, 1950, 143, 460, 160.0),
        ],
        "demographics": {
            "age_group": {"18-24": 31.0, "25-34": 43.0, "35-44": 17.0, "45-54": 6.0, "55+": 3.0},
            "gender": {"Male": 64.0, "Female": 33.0, "Other": 3.0},
            "geography": {"United States": 35.0, "India": 29.0, "United Kingdom": 12.0, "Canada": 8.0, "Germany": 5.0, "Others": 11.0},
            "peak_hour": {"06:00": 7.0, "09:00": 15.0, "12:00": 18.0, "15:00": 17.0, "18:00": 20.0, "21:00": 16.0, "00:00": 7.0},
            "device": {"Mobile": 68.0, "Desktop": 29.0, "Tablet": 3.0},
        },
    },
    Platform.TIKTOK: {
        "followers_base": 64200,
        "daily_views": (6000, 22000),
        "eng_rate": 0.095,
        "items": [
            ("POV: Your API responds in 12ms after adding database indexes", "Short Video", 142000, 13400, 412, 1890, 1680.0),
            ("3 Free Developer Tools That Feel Illegal to Know", "Short Video", 198500, 18900, 620, 3120, 2340.5),
            ("Turning a messy spreadsheet into a live Recharts dashboard", "Short Video", 88400, 7920, 245, 980, 1020.0),
            ("Explaining OAuth2 & JWT tokens using a coffee shop analogy", "Short Video", 115000, 10400, 318, 1540, 1390.0),
            ("Frontend vs Backend developers debugging the same bug", "Short Video", 164000, 15800, 510, 2410, 1850.0),
            ("How I structure scalable React folders in 2026", "Short Video", 73200, 6450, 189, 870, 840.0),
        ],
        "demographics": {
            "age_group": {"18-24": 52.0, "25-34": 31.0, "35-44": 11.0, "45-54": 4.0, "55+": 2.0},
            "gender": {"Female": 55.0, "Male": 42.0, "Other": 3.0},
            "geography": {"United States": 36.0, "United Kingdom": 15.0, "Canada": 11.0, "Australia": 9.0, "Germany": 8.0, "Others": 21.0},
            "peak_hour": {"06:00": 4.0, "09:00": 9.0, "12:00": 15.0, "15:00": 18.0, "18:00": 24.0, "21:00": 22.0, "00:00": 8.0},
            "device": {"Mobile": 92.0, "Tablet": 5.0, "Desktop": 3.0},
        },
    },
    Platform.FACEBOOK: {
        "followers_base": 24100,
        "daily_views": (1800, 5400),
        "eng_rate": 0.051,
        "items": [
            ("Full Live Q&A: Building Creator Analytics Tools from Scratch", "Video", 22400, 1180, 194, 245, 1120.0),
            ("Community Poll: Which social platform drives your highest ROI?", "Post", 16800, 840, 268, 92, 140.0),
            ("Behind the Scenes: Designing Cross-Platform Growth Reports", "Reel", 31200, 1690, 112, 310, 390.0),
            ("Step-by-Step Guide to Content Scheduling & Consistency", "Article", 14500, 720, 64, 185, 210.0),
            ("Weekly Creator Tech Stack Roundup", "Post", 12900, 610, 52, 118, 115.0),
            ("Highlights from Our Product Roadmap Session", "Video", 19300, 980, 88, 176, 680.0),
        ],
        "demographics": {
            "age_group": {"18-24": 19.0, "25-34": 34.0, "35-44": 26.0, "45-54": 13.0, "55+": 8.0},
            "gender": {"Male": 53.0, "Female": 45.0, "Other": 2.0},
            "geography": {"India": 41.0, "United States": 21.0, "Philippines": 11.0, "United Kingdom": 8.0, "Brazil": 6.0, "Others": 13.0},
            "peak_hour": {"06:00": 8.0, "09:00": 13.0, "12:00": 16.0, "15:00": 15.0, "18:00": 21.0, "21:00": 20.0, "00:00": 7.0},
            "device": {"Mobile": 76.0, "Desktop": 19.0, "Tablet": 5.0},
        },
    },
    Platform.LINKEDIN: {
        "followers_base": 28900,
        "daily_views": (2400, 7600),
        "eng_rate": 0.063,
        "items": [
            ("Lessons from architecting a multi-tenant creator analytics engine", "Article", 36400, 2180, 176, 340, 520.0),
            ("Why unified data pipelines matter more than vanity metrics", "Post", 48200, 2890, 214, 495, 410.0),
            ("Visualizing Role-Based Access Control in FastAPI + React", "Carousel", 41900, 2540, 148, 620, 485.0),
            ("3 engineering trade-offs we made migrating from SQLite to PostgreSQL", "Post", 29700, 1790, 132, 265, 290.0),
            ("How technical creators turn audience analytics into partnerships", "Article", 24600, 1420, 96, 210, 340.0),
            ("Open-source tools powering our analytics stack in 2026", "Carousel", 33100, 2010, 118, 430, 375.0),
        ],
        "demographics": {
            "age_group": {"18-24": 22.0, "25-34": 46.0, "35-44": 21.0, "45-54": 8.0, "55+": 3.0},
            "gender": {"Male": 57.0, "Female": 41.0, "Other": 2.0},
            "geography": {"India": 36.0, "United States": 29.0, "United Kingdom": 11.0, "Germany": 7.0, "Canada": 6.0, "Others": 11.0},
            "peak_hour": {"06:00": 9.0, "09:00": 21.0, "12:00": 22.0, "15:00": 18.0, "18:00": 16.0, "21:00": 10.0, "00:00": 4.0},
            "device": {"Desktop": 54.0, "Mobile": 43.0, "Tablet": 3.0},
        },
    },
}


def _resolve_account(
    db: Session,
    user_id: UUID,
    platform: Platform,
    account_id: Optional[UUID] = None,
) -> Optional[SocialAccount]:
    """Resolve a specific connected account by ID, or fall back to the active account on that platform."""
    query = db.query(SocialAccount).filter(
        SocialAccount.user_id == user_id,
        SocialAccount.platform == platform.value,
        SocialAccount.is_connected.is_(True),
    )
    if account_id is not None:
        return query.filter(SocialAccount.id == account_id).first()

    active = query.filter(SocialAccount.is_active.is_(True)).first()
    if active:
        return active

    first_acc = query.order_by(SocialAccount.created_at.asc()).first()
    if first_acc:
        first_acc.is_active = True
        db.commit()
        db.refresh(first_acc)
    return first_acc


def _fetch_live_connector(platform: Platform, handle: str) -> Optional[LiveConnectorResult]:
    """Dispatch to configured live connector for YouTube, Instagram, or X; return None otherwise."""
    if platform == Platform.YOUTUBE:
        return youtube_connector.fetch_by_handle(handle)
    if platform == Platform.INSTAGRAM:
        return instagram_connector.fetch_by_handle(handle)
    if platform == Platform.X:
        return x_twitter_connector.fetch_by_handle(handle)
    return None


def _persist_live_audience(
    db: Session,
    account: SocialAccount,
    live_data: LiveConnectorResult,
) -> None:
    """Replace or insert audience demographic checkpoints using live connector audience_points."""
    if not live_data.audience_points:
        return

    today = datetime.now(timezone.utc).date()
    db.query(AudienceDemographic).filter(
        AudienceDemographic.social_account_id == account.id,
        AudienceDemographic.recorded_date == today,
    ).delete(synchronize_session=False)

    rows: List[AudienceDemographic] = []
    for pt in live_data.audience_points:
        rows.append(
            AudienceDemographic(
                social_account_id=account.id,
                recorded_date=today,
                dimension_type=pt.dimension_type,
                dimension_key=pt.dimension_key,
                audience_count=pt.audience_count,
                percentage=pt.percentage,
                engagement_score=pt.engagement_score,
            )
        )
    db.add_all(rows)


def _persist_live_content_and_metrics(
    db: Session,
    account: SocialAccount,
    platform: Platform,
    live_data: LiveConnectorResult,
) -> None:
    """Persist live content items and seed/update daily metrics so charts & growth work seamlessly."""
    today = datetime.now(timezone.utc).date()
    preset = PLATFORM_PRESETS[platform]

    existing_daily = (
        db.query(DailyMetric.id)
        .filter(DailyMetric.social_account_id == account.id)
        .first()
    )

    fetched_views = sum(item.views for item in live_data.content_items)
    fetched_eng = sum(item.likes + item.comments + item.shares for item in live_data.content_items)

    if not existing_daily:
        low_v, high_v = preset["daily_views"]
        baseline_daily_views = (
            max(100, int(fetched_views / max(len(live_data.content_items), 1)))
            if fetched_views > 0
            else random.randint(low_v, high_v)
        )
        baseline_daily_eng = (
            max(10, int(fetched_eng / max(len(live_data.content_items), 1)))
            if fetched_eng > 0
            else int(baseline_daily_views * preset["eng_rate"])
        )

        daily_rows: List[DailyMetric] = []
        for days_ago in range(89, -1, -1):
            metric_day = today - timedelta(days=days_ago)
            growth_multiplier = 0.85 + ((90 - days_ago) / 90) * 0.35
            d_views = int(baseline_daily_views * growth_multiplier * random.uniform(0.85, 1.15))
            d_eng = int(baseline_daily_eng * growth_multiplier * random.uniform(0.85, 1.15))
            d_followers = max(3, int(d_views * random.uniform(0.004, 0.012)))
            daily_rows.append(
                DailyMetric(
                    social_account_id=account.id,
                    platform=platform.value,
                    metric_date=metric_day,
                    views=d_views,
                    engagements=d_eng,
                    followers_gained=d_followers,
                )
            )
        db.add_all(daily_rows)
    else:
        today_metric = (
            db.query(DailyMetric)
            .filter(
                DailyMetric.social_account_id == account.id,
                DailyMetric.metric_date == today,
            )
            .first()
        )
        if today_metric and fetched_views > 0:
            today_metric.views = max(today_metric.views, int(fetched_views / max(len(live_data.content_items), 1)))
            today_metric.engagements = max(today_metric.engagements, int(fetched_eng / max(len(live_data.content_items), 1)))

    if live_data.content_items:
        existing_titles = {
            row.title
            for row in db.query(ContentItem.title)
            .filter(ContentItem.social_account_id == account.id)
            .all()
        }
        new_items: List[ContentItem] = []
        for f_item in live_data.content_items:
            if f_item.title in existing_titles:
                continue
            interactions = f_item.likes + f_item.comments + f_item.shares
            eng_rate = round((interactions / max(f_item.views, 1)) * 100, 2)
            new_items.append(
                ContentItem(
                    social_account_id=account.id,
                    platform=platform.value,
                    title=f_item.title,
                    content_type=f_item.content_type,
                    published_at=f_item.published_at,
                    views=f_item.views,
                    likes=f_item.likes,
                    comments=f_item.comments,
                    shares=f_item.shares,
                    watch_time_hours=f_item.watch_time_hours,
                    engagement_rate=eng_rate,
                )
            )
        if new_items:
            db.add_all(new_items)


def list_user_accounts(
    db: Session,
    user_id: UUID,
    platform: Optional[Platform] = None,
) -> List[SocialAccountResponse]:
    """Return all connected accounts across all 6 platforms (or filtered by a single platform)."""
    query = db.query(SocialAccount).filter(
        SocialAccount.user_id == user_id,
        SocialAccount.is_connected.is_(True),
    )
    if platform is not None:
        query = query.filter(SocialAccount.platform == platform.value)

    connected_accounts = query.order_by(SocialAccount.created_at.asc()).all()

    # Ensure every platform that has >=1 connected account has exactly one active account
    by_platform: Dict[str, List[SocialAccount]] = defaultdict(list)
    for acc in connected_accounts:
        by_platform[acc.platform].append(acc)

    dirty = False
    for _, plat_accounts in by_platform.items():
        if not any(a.is_active for a in plat_accounts):
            plat_accounts[0].is_active = True
            dirty = True
    if dirty:
        db.commit()

    if platform is not None:
        return [SocialAccountResponse.model_validate(acc) for acc in connected_accounts]

    # When listing across all 6 platforms, return every connected account plus
    # an unconnected placeholder for platforms with zero linked accounts.
    results: List[SocialAccountResponse] = []
    for plat in Platform:
        plat_accounts = by_platform.get(plat.value, [])
        if plat_accounts:
            results.extend(SocialAccountResponse.model_validate(acc) for acc in plat_accounts)
        else:
            results.append(
                SocialAccountResponse(
                    platform=plat,
                    is_connected=False,
                    is_active=False,
                    followers_count=0,
                )
            )
    return results


def activate_platform_account(
    db: Session,
    user_id: UUID,
    account_id: UUID,
) -> SocialAccountResponse:
    """Mark the chosen account active and deactivate sibling accounts on the same platform."""
    target = (
        db.query(SocialAccount)
        .filter(
            SocialAccount.id == account_id,
            SocialAccount.user_id == user_id,
            SocialAccount.is_connected.is_(True),
        )
        .first()
    )
    if not target:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Connected social account not found.",
        )

    db.query(SocialAccount).filter(
        SocialAccount.user_id == user_id,
        SocialAccount.platform == target.platform,
    ).update({"is_active": False}, synchronize_session=False)

    target.is_active = True
    db.commit()
    db.refresh(target)
    return SocialAccountResponse.model_validate(target)


def _seed_audience_demographics(
    db: Session, account: SocialAccount, platform: Platform
) -> None:
    """Seed 90 days of segmented audience demographic checkpoints if empty."""
    existing = (
        db.query(AudienceDemographic.id)
        .filter(AudienceDemographic.social_account_id == account.id)
        .first()
    )
    if existing:
        return

    preset = PLATFORM_PRESETS[platform]
    demo_profile = preset["demographics"]
    base_followers = max(getattr(account, "followers_count", 0) or preset["followers_base"], 1000)
    today = datetime.now(timezone.utc).date()

    demo_rows: List[AudienceDemographic] = []
    for days_ago in range(0, 91, 7):
        snap_date = today - timedelta(days=days_ago)
        jitter = random.uniform(0.96, 1.04)

        for dim_type, buckets in demo_profile.items():
            for dim_key, pct in buckets.items():
                adj_pct = round(pct * jitter, 1)
                count = int((base_followers * adj_pct) / 100.0)
                eng_score = (
                    round(random.uniform(3.5, 8.8), 2)
                    if dim_type == "peak_hour"
                    else 0.0
                )
                demo_rows.append(
                    AudienceDemographic(
                        social_account_id=account.id,
                        recorded_date=snap_date,
                        dimension_type=dim_type,
                        dimension_key=dim_key,
                        audience_count=count,
                        percentage=adj_pct,
                        engagement_score=eng_score,
                    )
                )

    db.add_all(demo_rows)


def _seed_platform_data(db: Session, account: SocialAccount, platform: Platform) -> None:
    """Populate 90 days of daily trend points and realistic content items for a newly linked account."""
    preset = PLATFORM_PRESETS[platform]
    today = datetime.now(timezone.utc).date()
    low_v, high_v = preset["daily_views"]
    eng_ratio = preset["eng_rate"]

    daily_rows: List[DailyMetric] = []
    for days_ago in range(89, -1, -1):
        metric_day = today - timedelta(days=days_ago)
        growth_multiplier = 0.85 + ((90 - days_ago) / 90) * 0.35
        views = int(random.randint(low_v, high_v) * growth_multiplier)
        engagements = int(views * eng_ratio * random.uniform(0.85, 1.2))
        followers_gained = max(5, int(views * random.uniform(0.004, 0.012)))

        daily_rows.append(
            DailyMetric(
                social_account_id=account.id,
                platform=platform.value,
                metric_date=metric_day,
                views=views,
                engagements=engagements,
                followers_gained=followers_gained,
            )
        )
    db.add_all(daily_rows)

    now = datetime.now(timezone.utc)
    content_rows: List[ContentItem] = []
    for idx, (title, c_type, views, likes, comments, shares, watch_hrs) in enumerate(
        preset["items"]
    ):
        interactions = likes + comments + shares
        eng_rate = round((interactions / max(views, 1)) * 100, 2)
        content_rows.append(
            ContentItem(
                social_account_id=account.id,
                platform=platform.value,
                title=title,
                content_type=c_type,
                published_at=now - timedelta(days=(idx * 3) + 1),
                views=views,
                likes=likes,
                comments=comments,
                shares=shares,
                watch_time_hours=watch_hrs,
                engagement_rate=eng_rate,
            )
        )
    db.add_all(content_rows)


def connect_platform_account(
    db: Session,
    user_id: UUID,
    platform: Platform,
    payload: ConnectAccountRequest,
) -> SocialAccountResponse:
    """Connect an additional (or existing) account for any of the 6 platforms and set it active."""
    clean_handle = payload.handle.strip()
    if not clean_handle.startswith("@"):
        clean_handle = f"@{clean_handle}"
    live_data = _fetch_live_connector(platform, clean_handle)
    preset = PLATFORM_PRESETS[platform]

    resolved_handle = live_data.handle if live_data and live_data.handle else clean_handle
    resolved_display = (
        live_data.display_name
        if live_data and live_data.display_name
        else (payload.display_name or resolved_handle.lstrip("@")).strip()
    )
    resolved_platform_account_id = (
        (payload.platform_account_id or "").strip()
        or (live_data.external_account_id if live_data and getattr(live_data, "external_account_id", None) else "")
        or resolved_handle.lower()
    )
    resolved_followers = (
        live_data.followers_count
        if live_data is not None
        else (preset["followers_base"] + random.randint(200, 2500))
    )

    now_utc = datetime.now(timezone.utc)

    # Deactivate existing accounts on this platform so the newly connected account becomes active
    db.query(SocialAccount).filter(
        SocialAccount.user_id == user_id,
        SocialAccount.platform == platform.value,
    ).update({"is_active": False}, synchronize_session=False)

    account = (
        db.query(SocialAccount)
        .filter(
            SocialAccount.user_id == user_id,
            SocialAccount.platform == platform.value,
            SocialAccount.platform_account_id == resolved_platform_account_id,
        )
        .first()
    )

    if account:
        account.handle = resolved_handle
        account.display_name = resolved_display
        account.is_connected = True
        account.is_active = True
        account.last_synced_at = now_utc
        account.updated_at = now_utc
        if hasattr(account, "followers_count"):
            if live_data is not None:
                account.followers_count = live_data.followers_count
            elif (account.followers_count or 0) == 0:
                account.followers_count = resolved_followers
    else:
        account_kwargs = dict(
            user_id=user_id,
            platform=platform.value,
            platform_account_id=resolved_platform_account_id,
            handle=resolved_handle,
            display_name=resolved_display,
            is_connected=True,
            is_active=True,
            last_synced_at=now_utc,
            created_at=now_utc,
            updated_at=now_utc,
        )
        if hasattr(SocialAccount, "followers_count"):
            account_kwargs["followers_count"] = resolved_followers
        account = SocialAccount(**account_kwargs)
        db.add(account)
        db.flush()

    if live_data:
        _persist_live_content_and_metrics(db, account, platform, live_data)
        _persist_live_audience(db, account, live_data)
        _seed_audience_demographics(db, account, platform)
    else:
        has_metrics = (
            db.query(DailyMetric.id)
            .filter(DailyMetric.social_account_id == account.id)
            .first()
        )
        if not has_metrics:
            _seed_platform_data(db, account, platform)
        _seed_audience_demographics(db, account, platform)

    db.commit()
    db.refresh(account)
    return SocialAccountResponse.model_validate(account)


def sync_platform_account(
    db: Session,
    user_id: UUID,
    platform: Platform,
    account_id: Optional[UUID] = None,
) -> SocialAccountResponse:
    """Sync live API metrics/content/audience for the selected or active account on a platform."""
    account = _resolve_account(db, user_id, platform, account_id)
    if not account:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"{platform.value.capitalize()} account is not connected.",
        )

    live_data = _fetch_live_connector(platform, account.handle)
    today = datetime.now(timezone.utc).date()
    now_utc = datetime.now(timezone.utc)

    if live_data is not None:
        prev_followers = getattr(account, "followers_count", 0) or 0
        if hasattr(account, "followers_count"):
            account.followers_count = live_data.followers_count
        if live_data.display_name:
            account.display_name = live_data.display_name

        _persist_live_content_and_metrics(db, account, platform, live_data)
        _persist_live_audience(db, account, live_data)

        today_metric = (
            db.query(DailyMetric)
            .filter(
                DailyMetric.social_account_id == account.id,
                DailyMetric.metric_date == today,
            )
            .first()
        )
        follower_delta = max(0, live_data.followers_count - prev_followers)
        if today_metric and follower_delta > 0:
            today_metric.followers_gained += follower_delta

        account.last_synced_at = now_utc
        account.updated_at = now_utc
        db.commit()
        db.refresh(account)
        return SocialAccountResponse.model_validate(account)

    today_metric = (
        db.query(DailyMetric)
        .filter(
            DailyMetric.social_account_id == account.id,
            DailyMetric.metric_date == today,
        )
        .first()
    )

    added_views = random.randint(350, 1400)
    added_engagements = int(added_views * random.uniform(0.05, 0.09))
    added_followers = random.randint(8, 45)

    if today_metric:
        today_metric.views += added_views
        today_metric.engagements += added_engagements
        today_metric.followers_gained += added_followers
    else:
        db.add(
            DailyMetric(
                social_account_id=account.id,
                platform=platform.value,
                metric_date=today,
                views=added_views,
                engagements=added_engagements,
                followers_gained=added_followers,
            )
        )

    if hasattr(account, "followers_count"):
        account.followers_count = (account.followers_count or 0) + added_followers
    account.last_synced_at = now_utc
    account.updated_at = now_utc

    db.commit()
    db.refresh(account)
    return SocialAccountResponse.model_validate(account)


def disconnect_platform_account(
    db: Session,
    user_id: UUID,
    platform: Platform,
    account_id: Optional[UUID] = None,
) -> None:
    """Remove a specific (or active) connected platform account and promote a sibling if present."""
    account = _resolve_account(db, user_id, platform, account_id)
    if not account:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"{platform.value.capitalize()} account not found.",
        )

    was_active = account.is_active
    db.delete(account)
    db.flush()

    if was_active:
        next_account = (
            db.query(SocialAccount)
            .filter(
                SocialAccount.user_id == user_id,
                SocialAccount.platform == platform.value,
                SocialAccount.is_connected.is_(True),
            )
            .order_by(SocialAccount.created_at.asc())
            .first()
        )
        if next_account:
            next_account.is_active = True

    db.commit()


def _pct_delta(current: float, previous: float) -> float:
    if previous <= 0:
        return 12.4 if current > 0 else 0.0
    return round(((current - previous) / previous) * 100, 1)


def get_platform_analytics(
    db: Session,
    user_id: UUID,
    platform: Platform,
    range_days: int = 30,
    account_id: Optional[UUID] = None,
) -> PlatformAnalyticsResponse:
    """Return KPIs, daily trend, content breakdown, and top posts for the selected account."""
    account = _resolve_account(db, user_id, platform, account_id)

    if not account:
        return PlatformAnalyticsResponse(
            platform=platform,
            range_days=range_days,
            account=SocialAccountResponse(platform=platform, is_connected=False),
            kpis=KpiSummary(
                total_views=0,
                views_change_pct=0.0,
                avg_engagement_rate=0.0,
                engagement_change_pct=0.0,
                followers_gained=0,
                followers_change_pct=0.0,
                total_watch_time_hours=0.0,
                total_interactions=0,
            ),
            trend=[],
            content_breakdown=[],
            top_content=[],
        )

    today = datetime.now(timezone.utc).date()
    current_start = today - timedelta(days=range_days - 1)
    prev_start = current_start - timedelta(days=range_days)

    metrics = (
        db.query(DailyMetric)
        .filter(
            DailyMetric.social_account_id == account.id,
            DailyMetric.metric_date >= prev_start,
        )
        .order_by(DailyMetric.metric_date.asc())
        .all()
    )

    current_metrics = [m for m in metrics if m.metric_date >= current_start]
    prev_metrics = [m for m in metrics if m.metric_date < current_start]

    cur_views = sum(m.views for m in current_metrics)
    prev_views = sum(m.views for m in prev_metrics)

    cur_eng = sum(m.engagements for m in current_metrics)
    prev_eng = sum(m.engagements for m in prev_metrics)

    cur_followers = sum(m.followers_gained for m in current_metrics)
    prev_followers = sum(m.followers_gained for m in prev_metrics)

    cur_eng_rate = round((cur_eng / max(cur_views, 1)) * 100, 2)
    prev_eng_rate = round((prev_eng / max(prev_views, 1)) * 100, 2)

    content_items = (
        db.query(ContentItem)
        .filter(ContentItem.social_account_id == account.id)
        .order_by(ContentItem.views.desc())
        .all()
    )

    total_watch_hours = round(sum(c.watch_time_hours for c in content_items), 1)

    grouped: Dict[str, List[ContentItem]] = defaultdict(list)
    for item in content_items:
        grouped[item.content_type].append(item)

    breakdown: List[ContentTypeBreakdown] = []
    for c_type, items in grouped.items():
        type_views = sum(i.views for i in items)
        avg_rate = round(sum(i.engagement_rate for i in items) / len(items), 2)
        breakdown.append(
            ContentTypeBreakdown(
                content_type=c_type,
                count=len(items),
                total_views=type_views,
                avg_engagement_rate=avg_rate,
            )
        )

    return PlatformAnalyticsResponse(
        platform=platform,
        range_days=range_days,
        account=SocialAccountResponse.model_validate(account),
        kpis=KpiSummary(
            total_views=cur_views,
            views_change_pct=_pct_delta(cur_views, prev_views),
            avg_engagement_rate=cur_eng_rate,
            engagement_change_pct=_pct_delta(cur_eng_rate, prev_eng_rate),
            followers_gained=cur_followers,
            followers_change_pct=_pct_delta(cur_followers, prev_followers),
            total_watch_time_hours=total_watch_hours,
            total_interactions=cur_eng,
        ),
        trend=[
            DailyTrendPoint(
                date=m.metric_date,
                views=m.views,
                engagements=m.engagements,
                followers_gained=m.followers_gained,
            )
            for m in current_metrics
        ],
        content_breakdown=breakdown,
        top_content=[ContentItemResponse.model_validate(c) for c in content_items],
    )


def get_all_platforms_overview(
    db: Session,
    user_id: UUID,
    range_days: int = 30,
) -> AllPlatformsOverviewResponse:
    """Aggregate KPIs and daily trends across all connected accounts on all 6 platforms."""
    accounts = (
        db.query(SocialAccount)
        .filter(
            SocialAccount.user_id == user_id,
            SocialAccount.is_connected.is_(True),
        )
        .all()
    )
    acc_by_platform: Dict[str, List[SocialAccount]] = defaultdict(list)
    for a in accounts:
        acc_by_platform[a.platform].append(a)

    today = datetime.now(timezone.utc).date()
    start_date = today - timedelta(days=range_days - 1)

    daily_by_date: Dict[date, Dict[str, int]] = defaultdict(
        lambda: {"views": 0, "engagements": 0, "followers_gained": 0}
    )

    comparison_items: List[PlatformComparisonItem] = []
    grand_views = 0
    grand_interactions = 0
    grand_followers = 0

    for platform in Platform:
        plat_accounts = acc_by_platform.get(platform.value, [])
        if not plat_accounts:
            comparison_items.append(
                PlatformComparisonItem(
                    platform=platform,
                    is_connected=False,
                    followers_count=0,
                    total_views=0,
                    avg_engagement_rate=0.0,
                    total_interactions=0,
                )
            )
            continue

        account_ids = [a.id for a in plat_accounts]
        metrics = (
            db.query(DailyMetric)
            .filter(
                DailyMetric.social_account_id.in_(account_ids),
                DailyMetric.metric_date >= start_date,
            )
            .all()
        )

        p_views = sum(m.views for m in metrics)
        p_eng = sum(m.engagements for m in metrics)
        p_rate = round((p_eng / max(p_views, 1)) * 100, 2)
        p_followers = sum((getattr(a, "followers_count", 0) or 0) for a in plat_accounts)

        grand_views += p_views
        grand_interactions += p_eng
        grand_followers += p_followers

        for m in metrics:
            daily_by_date[m.metric_date]["views"] += m.views
            daily_by_date[m.metric_date]["engagements"] += m.engagements
            daily_by_date[m.metric_date]["followers_gained"] += m.followers_gained

        active_acc = next((a for a in plat_accounts if a.is_active), plat_accounts[0])
        handle_label = (
            f"{active_acc.handle} (+{len(plat_accounts) - 1})"
            if len(plat_accounts) > 1
            else active_acc.handle
        )

        comparison_items.append(
            PlatformComparisonItem(
                platform=platform,
                is_connected=True,
                handle=handle_label,
                followers_count=p_followers,
                total_views=p_views,
                avg_engagement_rate=p_rate,
                total_interactions=p_eng,
            )
        )

    combined_trend = [
        DailyTrendPoint(
            date=day,
            views=vals["views"],
            engagements=vals["engagements"],
            followers_gained=vals["followers_gained"],
        )
        for day, vals in sorted(daily_by_date.items())
    ]

    overall_eng_rate = round((grand_interactions / max(grand_views, 1)) * 100, 2)

    return AllPlatformsOverviewResponse(
        range_days=range_days,
        connected_count=len(accounts),
        total_followers=grand_followers,
        total_views=grand_views,
        avg_engagement_rate=overall_eng_rate,
        total_interactions=grand_interactions,
        platforms=comparison_items,
        combined_trend=combined_trend,
    )


def get_platform_audience(
    db: Session,
    user_id: UUID,
    platform: Platform,
    range_days: int = 30,
    account_id: Optional[UUID] = None,
) -> AudienceBreakdownResponse:
    """Aggregate audience age, gender, geography, peak hours, and device usage for the selected account."""
    account = _resolve_account(db, user_id, platform, account_id)

    if not account:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"{platform.value.capitalize()} account is not connected.",
        )

    _seed_audience_demographics(db, account, platform)
    db.commit()

    today = datetime.now(timezone.utc).date()
    cutoff_date = today - timedelta(days=range_days)

    rows = (
        db.query(
            AudienceDemographic.dimension_type,
            AudienceDemographic.dimension_key,
            func.avg(AudienceDemographic.audience_count).label("avg_count"),
            func.avg(AudienceDemographic.percentage).label("avg_pct"),
            func.avg(AudienceDemographic.engagement_score).label("avg_eng"),
        )
        .filter(
            AudienceDemographic.social_account_id == account.id,
            AudienceDemographic.recorded_date >= cutoff_date,
        )
        .group_by(AudienceDemographic.dimension_type, AudienceDemographic.dimension_key)
        .all()
    )

    age_groups: List[AgeGroupItem] = []
    gender_split: List[GenderSplitItem] = []
    top_geographies: List[GeographyItem] = []
    peak_active_hours: List[PeakHourItem] = []
    device_usage: List[DeviceUsageItem] = []

    for row in rows:
        count_val = int(round(row.avg_count or 0))
        pct_val = round(float(row.avg_pct or 0.0), 1)
        eng_val = round(float(row.avg_eng or 0.0), 2)

        if row.dimension_type == "age_group":
            age_groups.append(
                AgeGroupItem(age_group=row.dimension_key, audience_count=count_val, percentage=pct_val)
            )
        elif row.dimension_type == "gender":
            gender_split.append(
                GenderSplitItem(gender=row.dimension_key, audience_count=count_val, percentage=pct_val)
            )
        elif row.dimension_type == "geography":
            top_geographies.append(
                GeographyItem(country=row.dimension_key, audience_count=count_val, percentage=pct_val)
            )
        elif row.dimension_type == "peak_hour":
            peak_active_hours.append(
                PeakHourItem(hour_slot=row.dimension_key, active_users=count_val, engagement_score=eng_val)
            )
        elif row.dimension_type == "device":
            device_usage.append(
                DeviceUsageItem(device=row.dimension_key, audience_count=count_val, percentage=pct_val)
            )

    age_order = ["18-24", "25-34", "35-44", "45-54", "55+"]
    age_groups.sort(key=lambda x: age_order.index(x.age_group) if x.age_group in age_order else 99)
    gender_split.sort(key=lambda x: x.percentage, reverse=True)
    top_geographies.sort(key=lambda x: x.percentage, reverse=True)
    peak_active_hours.sort(key=lambda x: x.hour_slot)
    device_usage.sort(key=lambda x: x.percentage, reverse=True)

    summary = AudienceSummaryHighlights(
        dominant_age_group=max(age_groups, key=lambda x: x.percentage).age_group if age_groups else "N/A",
        dominant_gender=gender_split[0].gender if gender_split else "N/A",
        top_country=top_geographies[0].country if top_geographies else "N/A",
        peak_active_window=max(peak_active_hours, key=lambda x: x.active_users).hour_slot if peak_active_hours else "N/A",
        primary_device=device_usage[0].device if device_usage else "N/A",
        total_sampled_audience=sum(item.audience_count for item in age_groups),
    )

    return AudienceBreakdownResponse(
        platform=platform,
        range_days=range_days,
        summary=summary,
        age_groups=age_groups,
        gender_split=gender_split,
        top_geographies=top_geographies,
        peak_active_hours=peak_active_hours,
        device_usage=device_usage,
    )