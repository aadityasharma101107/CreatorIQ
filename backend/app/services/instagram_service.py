from datetime import datetime, timedelta, timezone
from typing import Any, Dict, List
from urllib.parse import urlencode
from uuid import UUID

import requests
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.social_account import SocialAccount

INSTAGRAM_AUTH_BASE = "https://www.instagram.com/oauth/authorize"
INSTAGRAM_TOKEN_URL = "https://api.instagram.com/oauth/access_token"
INSTAGRAM_GRAPH_BASE = "https://graph.instagram.com"

SCOPES = "instagram_business_basic,instagram_business_manage_insights"


def build_instagram_auth_url(state: str) -> str:
    params = {
        "client_id": settings.INSTAGRAM_CLIENT_ID,
        "redirect_uri": settings.INSTAGRAM_REDIRECT_URI,
        "response_type": "code",
        "scope": SCOPES,
        "state": state,
    }
    return f"{INSTAGRAM_AUTH_BASE}?{urlencode(params)}"


def exchange_code_for_long_lived_token(code: str) -> Dict[str, Any]:
    # 1. Exchange authorization code for short-lived token (~1 hour)
    short_resp = requests.post(
        INSTAGRAM_TOKEN_URL,
        data={
            "client_id": settings.INSTAGRAM_CLIENT_ID,
            "client_secret": settings.INSTAGRAM_CLIENT_SECRET,
            "grant_type": "authorization_code",
            "redirect_uri": settings.INSTAGRAM_REDIRECT_URI,
            "code": code,
        },
        timeout=15,
    )
    short_resp.raise_for_status()
    short_data = short_resp.json()
    short_token = short_data["access_token"]

    # 2. Exchange short-lived token for long-lived token (60 days)
    long_resp = requests.get(
        f"{INSTAGRAM_GRAPH_BASE}/access_token",
        params={
            "grant_type": "ig_exchange_token",
            "client_secret": settings.INSTAGRAM_CLIENT_SECRET,
            "access_token": short_token,
        },
        timeout=15,
    )
    long_resp.raise_for_status()
    long_data = long_resp.json()

    return {
        "access_token": long_data["access_token"],
        "expires_in": int(long_data.get("expires_in", 5184000)),  # default 60 days
        "user_id": str(short_data.get("user_id", "")),
    }


def fetch_instagram_profile(access_token: str) -> Dict[str, Any]:
    resp = requests.get(
        f"{INSTAGRAM_GRAPH_BASE}/me",
        params={
            "fields": (
                "user_id,username,name,account_type,"
                "profile_picture_url,followers_count,follows_count,media_count"
            ),
            "access_token": access_token,
        },
        timeout=15,
    )
    resp.raise_for_status()
    return resp.json()


def fetch_instagram_media(access_token: str, limit: int = 25) -> List[Dict[str, Any]]:
    resp = requests.get(
        f"{INSTAGRAM_GRAPH_BASE}/me/media",
        params={
            "fields": (
                "id,caption,media_type,media_url,thumbnail_url,"
                "permalink,timestamp,like_count,comments_count"
            ),
            "limit": limit,
            "access_token": access_token,
        },
        timeout=15,
    )
    resp.raise_for_status()
    return resp.json().get("data", [])


def upsert_instagram_account(
    db: Session,
    user_id: UUID,
    profile: Dict[str, Any],
    access_token: str,
    expires_in: int,
) -> SocialAccount:
    platform_account_id = str(profile.get("user_id") or profile.get("id"))
    expires_at = datetime.now(timezone.utc) + timedelta(seconds=expires_in)

    account = (
        db.query(SocialAccount)
        .filter(
            SocialAccount.user_id == user_id,
            SocialAccount.platform == "instagram",
        )
        .first()
    )

    if account:
        account.platform_account_id = platform_account_id
        account.handle = profile.get("username") or account.handle
        account.display_name = profile.get("name") or profile.get("username")
        account.followers_count = int(profile.get("followers_count") or 0)
        account.is_connected = True
        if hasattr(account, "access_token"):
            account.access_token = access_token
        if hasattr(account, "token_expires_at"):
            account.token_expires_at = expires_at
        if hasattr(account, "last_synced_at"):
            account.last_synced_at = datetime.now(timezone.utc)
    else:
        kwargs = {
            "user_id": user_id,
            "platform": "instagram",
            "platform_account_id": platform_account_id,
            "handle": profile.get("username", ""),
            "display_name": profile.get("name") or profile.get("username", ""),
            "followers_count": int(profile.get("followers_count") or 0),
            "is_connected": True,
        }
        if hasattr(SocialAccount, "access_token"):
            kwargs["access_token"] = access_token
        if hasattr(SocialAccount, "token_expires_at"):
            kwargs["token_expires_at"] = expires_at
        if hasattr(SocialAccount, "last_synced_at"):
            kwargs["last_synced_at"] = datetime.now(timezone.utc)

        account = SocialAccount(**kwargs)
        db.add(account)

    db.commit()
    db.refresh(account)
    return account
