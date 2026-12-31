from datetime import datetime, timedelta, timezone
import logging
from typing import Optional
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import RedirectResponse
from jose import JWTError, jwt
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.config import settings
from app.db.session import get_db
from app.models.audience_demographic import AudienceDemographic
from app.models.content_item import ContentItem, DailyMetric
from app.models.social_account import Platform, SocialAccount
from app.models.user import User
from app.services.connectors.youtube import OAuthYouTubeBundle, youtube_connector
from app.services.instagram_service import (
    build_instagram_auth_url,
    exchange_code_for_long_lived_token,
    fetch_instagram_media,
    fetch_instagram_profile,
    upsert_instagram_account,
)





router = APIRouter()
logger = logging.getLogger(__name__)


def _create_oauth_state_token(user_id: UUID, platform: str) -> str:
    expire = datetime.now(timezone.utc) + timedelta(minutes=15)
    payload = {
        "sub": str(user_id),
        "platform": platform,
        "purpose": "oauth_connect",
        "exp": expire,
    }
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def _decode_oauth_state_token(state: str) -> tuple[UUID, str]:
    try:
        payload = jwt.decode(state, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        if payload.get("purpose") != "oauth_connect":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid OAuth state.",
            )
        user_id = UUID(str(payload["sub"]))
        platform = str(payload.get("platform") or "youtube")
        return user_id, platform
    except (JWTError, KeyError, ValueError) as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="OAuth state expired or invalid. Please retry connecting.",
        ) from exc


def _persist_oauth_youtube_data(
    db: Session,
    account: SocialAccount,
    bundle: OAuthYouTubeBundle,
) -> None:
    res = bundle.connector_result
    today = datetime.now(timezone.utc).date()

    # 1. Persist real daily metrics from YouTube Analytics API v2 if present
    if bundle.daily_points:
        existing_by_date = {
            row.metric_date: row
            for row in db.query(DailyMetric)
            .filter(DailyMetric.social_account_id == account.id)
            .all()
        }
        for pt in bundle.daily_points:
            existing = existing_by_date.get(pt.metric_date)
            if existing:
                existing.views = pt.views
                existing.engagements = pt.engagements
                existing.followers_gained = pt.followers_gained
            else:
                db.add(
                    DailyMetric(
                        social_account_id=account.id,
                        platform=Platform.YOUTUBE.value,
                        metric_date=pt.metric_date,
                        views=pt.views,
                        engagements=pt.engagements,
                        followers_gained=pt.followers_gained,
                    )
                )

    # 2. Persist real videos/shorts
    if res.content_items:
        existing_titles = {
            row.title
            for row in db.query(ContentItem.title)
            .filter(ContentItem.social_account_id == account.id)
            .all()
        }
        new_content = []
        for f_item in res.content_items:
            if f_item.title in existing_titles:
                continue
            interactions = f_item.likes + f_item.comments + f_item.shares
            eng_rate = round((interactions / max(f_item.views, 1)) * 100, 2)
            new_content.append(
                ContentItem(
                    social_account_id=account.id,
                    platform=Platform.YOUTUBE.value,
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
        if new_content:
            db.add_all(new_content)

    # 3. Replace today's demographic snapshot with OAuth audience breakdown
    if res.audience_points:
        db.query(AudienceDemographic).filter(
            AudienceDemographic.social_account_id == account.id,
            AudienceDemographic.recorded_date == today,
        ).delete(synchronize_session=False)

        db.add_all(
            [
                AudienceDemographic(
                    social_account_id=account.id,
                    recorded_date=today,
                    dimension_type=pt.dimension_type,
                    dimension_key=pt.dimension_key,
                    audience_count=pt.audience_count,
                    percentage=pt.percentage,
                    engagement_score=pt.engagement_score,
                )
                for pt in res.audience_points
            ]
        )


@router.get("/youtube/authorize")
def youtube_oauth_authorize(
    current_user: User = Depends(get_current_user),
):
    """Return Google OAuth 2.0 authorization URL for the logged-in user."""
    try:
        state = _create_oauth_state_token(current_user.id, Platform.YOUTUBE.value)
        auth_url = youtube_connector.build_oauth_authorize_url(state=state)
        return {"authorization_url": auth_url, "platform": Platform.YOUTUBE.value}
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc


@router.get("/youtube/callback")
def youtube_oauth_callback(
    code: Optional[str] = Query(default=None),
    state: Optional[str] = Query(default=None),
    error: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    """Handle Google OAuth callback, store tokens, sync YouTube Analytics, and redirect to frontend."""
    frontend_target = f"{settings.FRONTEND_URL.rstrip('/')}/dashboard/youtube"

    if error or not code or not state:
        return RedirectResponse(
            url=f"{frontend_target}?oauth=error&reason={error or 'missing_code'}"
        )

    user_id, _ = _decode_oauth_state_token(state)

    try:
        tokens = youtube_connector.exchange_code_for_tokens(code)
    except Exception as exc:
        logger.warning("OAuth token exchange failed: %s", exc)
        return RedirectResponse(
            url=f"{frontend_target}?oauth=error&reason=token_exchange_failed"
        )

    access_token = tokens.get("access_token")
    refresh_token = tokens.get("refresh_token")
    expires_at = tokens.get("expires_at")

    if not access_token:
        return RedirectResponse(
            url=f"{frontend_target}?oauth=error&reason=no_access_token"
        )

    bundle = youtube_connector.fetch_oauth_channel_and_analytics(
        access_token=access_token, days=90
    )
    if not bundle:
        return RedirectResponse(
            url=f"{frontend_target}?oauth=error&reason=analytics_fetch_failed"
        )

    res = bundle.connector_result
    channel_id = str(res.external_account_id or res.handle)
    now_utc = datetime.now(timezone.utc)

    # Set all existing YouTube accounts for this user to inactive so the newly connected/synced
    # channel becomes the selected account in the filter layer.
    db.query(SocialAccount).filter(
        SocialAccount.user_id == user_id,
        SocialAccount.platform == Platform.YOUTUBE.value,
    ).update({"is_active": False}, synchronize_session=False)

    # Match by platform_account_id (with fallback to external_account_id for legacy rows)
    # so a second YouTube channel creates a new SocialAccount row instead of overwriting Channel 1.
    account = (
        db.query(SocialAccount)
        .filter(
            SocialAccount.user_id == user_id,
            SocialAccount.platform == Platform.YOUTUBE.value,
            SocialAccount.platform_account_id == channel_id,
        )
        .first()
    )

    if account:
        account.handle = res.handle
        account.display_name = res.display_name
        account.platform_account_id = channel_id
        account.is_connected = True
        account.is_active = True
        account.access_token = access_token
        if refresh_token:
            account.refresh_token = refresh_token
        if expires_at:
            account.token_expires_at = expires_at
        account.last_synced_at = now_utc
        account.updated_at = now_utc
    else:
        account = SocialAccount(
            user_id=user_id,
            platform=Platform.YOUTUBE.value,
            platform_account_id=channel_id,
            handle=res.handle,
            display_name=res.display_name,
            is_connected=True,
            is_active=True,
            access_token=access_token,
            refresh_token=refresh_token,
            token_expires_at=expires_at,
            last_synced_at=now_utc,
            created_at=now_utc,
            updated_at=now_utc,
        )
        db.add(account)
        db.flush()

    _persist_oauth_youtube_data(db, account, bundle)
    db.commit()

    return RedirectResponse(url=f"{frontend_target}?oauth=success&platform=youtube")
    # return RedirectResponse(url=f"{settings.FRONTEND_URL}/dashboard/{SocialAccount.platform}?oauth=success")



@router.get("/instagram/authorize")
def instagram_authorize(current_user: User = Depends(get_current_user)):
    """Return Instagram OAuth authorization URL for the logged-in user."""
    try:
        state = _create_oauth_state_token(current_user.id, Platform.INSTAGRAM.value)
        auth_url = build_instagram_auth_url(state=state)
        return {
            "authorization_url": auth_url,
            "auth_url": auth_url,  # keep temporarily if frontend reads auth_url
            "platform": Platform.INSTAGRAM.value,
        }
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc


@router.get("/instagram/callback")
def instagram_callback(
    code: str = Query(...),
    state: str = Query(...),
    db: Session = Depends(get_db),
):
    """Handle Instagram OAuth callback, store long-lived token, and redirect to frontend."""
    frontend_target = f"{settings.FRONTEND_URL.rstrip('/')}/dashboard/instagram"

    if error or not code or not state:
        return RedirectResponse(
            url=f"{frontend_target}?oauth=error&reason={error or 'missing_code'}"
        )

    user_id, _ = _decode_oauth_state_token(state)

    try:
        token_data = exchange_code_for_long_lived_token(code)
        profile = fetch_instagram_profile(token_data["access_token"])
        upsert_instagram_account(
            db=db,
            user_id=user_id,
            profile=profile,
            access_token=token_data["access_token"],
            expires_in=token_data["expires_in"],
        )
        return RedirectResponse(
            url=f"{frontend_target}?oauth=success&platform=instagram"
        )
    except Exception as exc:
        logger.warning("Instagram OAuth callback failed: %s", exc)
        return RedirectResponse(
            url=f"{frontend_target}?oauth=error&reason=instagram_callback_failed"
        )


@router.post("/instagram/sync")
def instagram_sync(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    account = (
        db.query(SocialAccount)
        .filter(
            SocialAccount.user_id == current_user.id,
            SocialAccount.platform == Platform.INSTAGRAM.value,
            SocialAccount.is_connected.is_(True),
        )
        .first()
    )
    if not account or not getattr(account, "access_token", None):
        raise HTTPException(
            status_code=404,
            detail="No connected Instagram account found.",
        )

    profile = fetch_instagram_profile(account.access_token)
    media = fetch_instagram_media(account.access_token)
    upsert_instagram_account(
        db=db,
        user_id=current_user.id,
        profile=profile,
        access_token=account.access_token,
        expires_in=5184000,
    )
    return {
        "profile": profile,
        "media_count_fetched": len(media),
        "media": media,
    }