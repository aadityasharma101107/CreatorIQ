from dataclasses import dataclass, field
from datetime import date, datetime, timedelta, timezone

import logging
import re
from typing import Any, Dict, List, Optional, Tuple
from urllib.parse import urlencode
import httpx

from app.core.config import settings
from .base_connector import (
    BaseSocialConnector,
    FetchedAudiencePoint,
    FetchedContentItem,
    LiveConnectorResult,
)

logger = logging.getLogger(__name__)

GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth"
GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token"
YOUTUBE_DATA_API_URL = "https://www.googleapis.com/youtube/v3"
YOUTUBE_ANALYTICS_API_URL = "https://youtubeanalytics.googleapis.com/v2/reports"

YOUTUBE_OAUTH_SCOPES = [
    "https://www.googleapis.com/auth/youtube.readonly",
    "https://www.googleapis.com/auth/yt-analytics.readonly",
]


@dataclass
class OAuthDailyPoint:
    metric_date: date
    views: int
    engagements: int
    followers_gained: int
    watch_time_hours: float = 0.0


@dataclass
class OAuthYouTubeBundle:
    connector_result: LiveConnectorResult
    daily_points: List[OAuthDailyPoint] = field(default_factory=list)
    has_real_demographics: bool = False

def _parse_iso_seconds(duration: str) -> int:
    match = re.fullmatch(r"PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", duration or "")
    if not match:
        return 0
    hours = int(match.group(1) or 0)
    minutes = int(match.group(2) or 0)
    seconds = int(match.group(3) or 0)
    return hours * 3600 + minutes * 60 + seconds


def _format_country_name(code: str) -> str:
    mapping = {
        "IN": "India",
        "US": "United States",
        "GB": "United Kingdom",
        "CA": "Canada",
        "DE": "Germany",
        "AU": "Australia",
        "AE": "UAE",
        "BR": "Brazil",
        "PK": "Pakistan",
        "BD": "Bangladesh",
        "NP": "Nepal",
        "SG": "Singapore",
    }
    return mapping.get((code or "").upper(), (code or "Other").upper())


def _format_device_name(raw_device: str) -> str:
    mapping = {
        "MOBILE": "Mobile",
        "DESKTOP": "Desktop",
        "TV": "Smart TV",
        "TABLET": "Tablet",
        "GAME_CONSOLE": "Console",
    }
    return mapping.get((raw_device or "").upper(), "Other")



# class YouTubeConnector(BaseSocialConnector):
#     platform_name = "youtube"
#     base_url = YOUTUBE_DATA_API_URL

#     def _build_youtube_audience(
#         self,
#         followers: int,
#         channel_country: Optional[str],
#         upload_hours: List[int],
#     ) -> List[FetchedAudiencePoint]:
#         country_code = (channel_country or "IN").upper()
#         geo_presets: Dict[str, Dict[str, float]] = {
#             "IN": {"India": 36.0, "United States": 24.0, "United Kingdom": 10.0, "Canada": 8.0, "Germany": 6.0, "Others": 16.0},
#             "US": {"United States": 38.0, "India": 22.0, "United Kingdom": 11.0, "Canada": 9.0, "Germany": 6.0, "Others": 14.0},
#             "GB": {"United Kingdom": 35.0, "United States": 25.0, "India": 16.0, "Canada": 8.0, "Germany": 5.0, "Others": 11.0},
#         }
#         geography_map = geo_presets.get(
#             country_code,
#             {country_code: 34.0, "United States": 24.0, "India": 18.0, "United Kingdom": 8.0, "Others": 16.0},
#         )

#         peak_hour_map = {
#             "06:00": 6.0,
#             "09:00": 10.0,
#             "12:00": 14.0,
#             "15:00": 16.0,
#             "18:00": 22.0,
#             "21:00": 24.0,
#             "00:00": 8.0,
#         }
#         if upload_hours:
#             avg_h = sum(upload_hours) / len(upload_hours)
#             if avg_h < 11:
#                 peak_hour_map["09:00"] = 14.0
#                 peak_hour_map["21:00"] = 20.0

#         return self.build_audience_points(
#             followers=followers,
#             age_map={"18-24": 28.0, "25-34": 41.0, "35-44": 18.0, "45-54": 8.0, "55+": 5.0},
#             gender_map={"Male": 58.0, "Female": 39.0, "Other": 3.0},
#             geography_map=geography_map,
#             peak_hour_map=peak_hour_map,
#             device_map={"Mobile": 62.0, "Desktop": 28.0, "Smart TV": 7.0, "Tablet": 3.0},
#         )

#     def fetch_by_handle(self, handle: str) -> Optional[LiveConnectorResult]:
#         api_key = (settings.YOUTUBE_API_KEY or "").strip()
#         if not api_key:
#             return None

#         clean = self.clean_handle(handle)
#         if not clean:
#             return None

#         try:
#             with httpx.Client(timeout=settings.LIVE_API_TIMEOUT_SECONDS) as client:
#                 resp = client.get(
#                     f"{self.base_url}/channels",
#                     params={
#                         "part": "snippet,statistics,contentDetails",
#                         "forHandle": f"@{clean}",
#                         "key": api_key,
#                     },
#                 )
#                 resp.raise_for_status()
#                 channels = resp.json().get("items", [])

#                 if not channels:
#                     resp = client.get(
#                         f"{self.base_url}/channels",
#                         params={
#                             "part": "snippet,statistics,contentDetails",
#                             "forUsername": clean,
#                             "key": api_key,
#                         },
#                     )
#                     resp.raise_for_status()
#                     channels = resp.json().get("items", [])

#                 if not channels:
#                     logger.warning("YouTube channel not found for @%s", clean)
#                     return None

#                 channel = channels[0]
#                 snippet = channel.get("snippet", {})
#                 stats = channel.get("statistics", {})
#                 uploads_id = (
#                     channel.get("contentDetails", {})
#                     .get("relatedPlaylists", {})
#                     .get("uploads")
#                 )

#                 followers = int(stats.get("subscriberCount", 0))
#                 total_views = int(stats.get("viewCount", 0))
#                 total_posts = int(stats.get("videoCount", 0))
#                 display_name = snippet.get("title") or clean
#                 custom_url = snippet.get("customUrl") or f"@{clean}"
#                 country = snippet.get("country")
#                 thumbs = snippet.get("thumbnails", {})
#                 avatar_url = (
#                     thumbs.get("high", {}).get("url")
#                     or thumbs.get("medium", {}).get("url")
#                     or thumbs.get("default", {}).get("url")
#                 )

#                 content_items: List[FetchedContentItem] = []
#                 upload_hours: List[int] = []

#                 if uploads_id:
#                     pl_resp = client.get(
#                         f"{self.base_url}/playlistItems",
#                         params={
#                             "part": "contentDetails",
#                             "playlistId": uploads_id,
#                             "maxResults": 10,
#                             "key": api_key,
#                         },
#                     )
#                     if pl_resp.status_code == 200:
#                         video_ids = [
#                             entry["contentDetails"]["videoId"]
#                             for entry in pl_resp.json().get("items", [])
#                             if entry.get("contentDetails", {}).get("videoId")
#                         ]
#                         if video_ids:
#                             vid_resp = client.get(
#                                 f"{self.base_url}/videos",
#                                 params={
#                                     "part": "snippet,statistics,contentDetails",
#                                     "id": ",".join(video_ids),
#                                     "key": api_key,
#                                 },
#                             )
#                             if vid_resp.status_code == 200:
#                                 for vid in vid_resp.json().get("items", []):
#                                     v_snip = vid.get("snippet", {})
#                                     v_stat = vid.get("statistics", {})
#                                     v_det = vid.get("contentDetails", {})

#                                     pub_dt = self.parse_iso_datetime(v_snip.get("publishedAt"))
#                                     upload_hours.append(pub_dt.hour)

#                                     views = int(v_stat.get("viewCount", 0))
#                                     likes = int(v_stat.get("likeCount", 0))
#                                     comments = int(v_stat.get("commentCount", 0))
#                                     seconds = _parse_iso_seconds(v_det.get("duration", ""))
#                                     is_short = 0 < seconds <= 60

#                                     # Approximate watch hours from views and ~45% average retention
#                                     watch_hrs = round((views * (max(seconds, 30) / 3600.0)) * 0.45, 1)
#                                     title = v_snip.get("title", "Untitled Video")
#                                     desc = v_snip.get("description", "")
#                                     raw_tags = [
#                                         f"#{t.lower().replace(' ', '')}"
#                                         for t in v_snip.get("tags", [])[:4]
#                                         if t.strip()
#                                     ]
#                                     text_tags = self.extract_hashtags(f"{title} {desc}")
#                                     tags = list(dict.fromkeys(text_tags + raw_tags))[:8]

#                                     content_items.append(
#                                         FetchedContentItem(
#                                             external_id=vid["id"],
#                                             title=title,
#                                             content_type="Short" if is_short else "Video",
#                                             published_at=pub_dt,
#                                             views=views,
#                                             likes=likes,
#                                             comments=comments,
#                                             shares=0,
#                                             watch_time_hours=watch_hrs,
#                                             hashtags=tags,
#                                         )
#                                     )

#                 audience_points = self._build_youtube_audience(
#                     followers=followers,
#                     channel_country=country,
#                     upload_hours=upload_hours,
#                 )

#                 return LiveConnectorResult(
#                     platform=self.platform_name,
#                     handle=self.normalize_handle(custom_url),
#                     display_name=display_name,
#                     external_account_id=channel["id"],
#                     followers_count=followers,
#                     following_count=0,
#                     total_posts=total_posts,
#                     total_views=total_views,
#                     avatar_url=avatar_url,
#                     source="youtube_data_api_v3",
#                     content_items=content_items,
#                     audience_points=audience_points,
#                     extra={"country": country},
#                 )
#         except Exception as exc:
#             logger.warning("YouTube connector error for @%s: %s", clean, exc)
#             return None


# youtube_connector = YouTubeConnector()

class YouTubeConnector(BaseSocialConnector):
    platform_name = "youtube"
    base_url = YOUTUBE_DATA_API_URL

    # ------------------------------------------------------------------
    # OAuth 2.0 Authorization & Token Management
    # ------------------------------------------------------------------
    def build_oauth_authorize_url(self, state: str) -> str:
        client_id = (settings.GOOGLE_CLIENT_ID or "").strip()
        redirect_uri = (settings.GOOGLE_REDIRECT_URI or "").strip()
        if not client_id or not redirect_uri:
            raise ValueError("GOOGLE_CLIENT_ID and GOOGLE_REDIRECT_URI must be configured in .env")

        params = {
            "client_id": client_id,
            "redirect_uri": redirect_uri,
            "response_type": "code",
            "scope": " ".join(YOUTUBE_OAUTH_SCOPES),
            "access_type": "offline",
            "include_granted_scopes": "true",
            "prompt": "consent",
            "state": state,
        }
        return f"{GOOGLE_AUTH_URL}?{urlencode(params)}"

    def exchange_code_for_tokens(self, code: str) -> Dict[str, Any]:
        client_id = (settings.GOOGLE_CLIENT_ID or "").strip()
        client_secret = (settings.GOOGLE_CLIENT_SECRET or "").strip()
        redirect_uri = (settings.GOOGLE_REDIRECT_URI or "").strip()

        with httpx.Client(timeout=settings.LIVE_API_TIMEOUT_SECONDS) as client:
            resp = client.post(
                GOOGLE_TOKEN_URL,
                data={
                    "code": code,
                    "client_id": client_id,
                    "client_secret": client_secret,
                    "redirect_uri": redirect_uri,
                    "grant_type": "authorization_code",
                },
            )
            resp.raise_for_status()
            token_data = resp.json()

        expires_in = int(token_data.get("expires_in", 3600))
        token_data["expires_at"] = datetime.now(timezone.utc) + timedelta(seconds=max(60, expires_in - 60))
        return token_data

    def refresh_access_token(self, refresh_token: str) -> Optional[Dict[str, Any]]:
        client_id = (settings.GOOGLE_CLIENT_ID or "").strip()
        client_secret = (settings.GOOGLE_CLIENT_SECRET or "").strip()
        if not client_id or not client_secret or not refresh_token:
            return None

        try:
            with httpx.Client(timeout=settings.LIVE_API_TIMEOUT_SECONDS) as client:
                resp = client.post(
                    GOOGLE_TOKEN_URL,
                    data={
                        "client_id": client_id,
                        "client_secret": client_secret,
                        "refresh_token": refresh_token,
                        "grant_type": "refresh_token",
                    },
                )
                resp.raise_for_status()
                token_data = resp.json()

            expires_in = int(token_data.get("expires_in", 3600))
            token_data["expires_at"] = datetime.now(timezone.utc) + timedelta(seconds=max(60, expires_in - 60))
            return token_data
        except Exception as exc:
            logger.warning("Failed to refresh Google OAuth token: %s", exc)
            return None

    # ------------------------------------------------------------------
    # Private OAuth Channel + YouTube Analytics API v2 Fetcher
    # ------------------------------------------------------------------
    def _query_yt_analytics(
        self,
        client: httpx.Client,
        headers: Dict[str, str],
        start_date: date,
        end_date: date,
        metrics: str,
        dimensions: str,
        sort: Optional[str] = None,
        max_results: Optional[int] = None,
    ) -> List[List[Any]]:
        params: Dict[str, Any] = {
            "ids": "channel==MINE",
            "startDate": start_date.isoformat(),
            "endDate": end_date.isoformat(),
            "metrics": metrics,
            "dimensions": dimensions,
        }
        if sort:
            params["sort"] = sort
        if max_results:
            params["maxResults"] = max_results

        resp = client.get(YOUTUBE_ANALYTICS_API_URL, headers=headers, params=params)
        if resp.status_code != 200:
            logger.warning(
                "YouTube Analytics API (%s) returned %s: %s",
                dimensions,
                resp.status_code,
                resp.text[:300],
            )
            return []
        return resp.json().get("rows", []) or []

    def fetch_oauth_channel_and_analytics(
        self,
        access_token: str,
        days: int = 90,
    ) -> Optional[OAuthYouTubeBundle]:
        if not access_token:
            return None

        headers = {"Authorization": f"Bearer {access_token}"}
        end_date = datetime.now(timezone.utc).date()
        start_date = end_date - timedelta(days=days)

        try:
            with httpx.Client(timeout=settings.LIVE_API_TIMEOUT_SECONDS) as client:
                # 1. Fetch authenticated creator's own channel (mine=true)
                ch_resp = client.get(
                    f"{YOUTUBE_DATA_API_URL}/channels",
                    headers=headers,
                    params={
                        "part": "snippet,statistics,contentDetails",
                        "mine": "true",
                    },
                )
                ch_resp.raise_for_status()
                channels = ch_resp.json().get("items", [])
                if not channels:
                    logger.warning("No YouTube channel found for authenticated OAuth user.")
                    return None

                channel = channels[0]
                snippet = channel.get("snippet", {})
                stats = channel.get("statistics", {})
                uploads_id = (
                    channel.get("contentDetails", {})
                    .get("relatedPlaylists", {})
                    .get("uploads")
                )

                followers = int(stats.get("subscriberCount", 0))
                total_views = int(stats.get("viewCount", 0))
                total_posts = int(stats.get("videoCount", 0))
                display_name = snippet.get("title") or "YouTube Creator"
                custom_url = snippet.get("customUrl") or f"@{display_name.replace(' ', '')}"
                country = snippet.get("country")
                thumbs = snippet.get("thumbnails", {})
                avatar_url = (
                    thumbs.get("high", {}).get("url")
                    or thumbs.get("medium", {}).get("url")
                    or thumbs.get("default", {}).get("url")
                )

                # 2. Fetch recent uploads via OAuth token (includes unlisted/public uploads)
                content_items: List[FetchedContentItem] = []
                upload_hours: List[int] = []
                if uploads_id:
                    pl_resp = client.get(
                        f"{YOUTUBE_DATA_API_URL}/playlistItems",
                        headers=headers,
                        params={
                            "part": "contentDetails",
                            "playlistId": uploads_id,
                            "maxResults": 15,
                        },
                    )
                    if pl_resp.status_code == 200:
                        video_ids = [
                            entry["contentDetails"]["videoId"]
                            for entry in pl_resp.json().get("items", [])
                            if entry.get("contentDetails", {}).get("videoId")
                        ]
                        if video_ids:
                            vid_resp = client.get(
                                f"{YOUTUBE_DATA_API_URL}/videos",
                                headers=headers,
                                params={
                                    "part": "snippet,statistics,contentDetails",
                                    "id": ",".join(video_ids),
                                },
                            )
                            if vid_resp.status_code == 200:
                                for vid in vid_resp.json().get("items", []):
                                    v_snip = vid.get("snippet", {})
                                    v_stat = vid.get("statistics", {})
                                    v_det = vid.get("contentDetails", {})

                                    pub_dt = self.parse_iso_datetime(v_snip.get("publishedAt"))
                                    upload_hours.append(pub_dt.hour)

                                    views = int(v_stat.get("viewCount", 0))
                                    likes = int(v_stat.get("likeCount", 0))
                                    comments = int(v_stat.get("commentCount", 0))
                                    seconds = _parse_iso_seconds(v_det.get("duration", ""))
                                    is_short = 0 < seconds <= 60
                                    watch_hrs = round((views * (max(seconds, 30) / 3600.0)) * 0.45, 1)

                                    title = v_snip.get("title", "Untitled Video")
                                    desc = v_snip.get("description", "")
                                    raw_tags = [
                                        f"#{t.lower().replace(' ', '')}"
                                        for t in v_snip.get("tags", [])[:4]
                                        if t.strip()
                                    ]
                                    text_tags = self.extract_hashtags(f"{title} {desc}")
                                    tags = list(dict.fromkeys(text_tags + raw_tags))[:8]

                                    content_items.append(
                                        FetchedContentItem(
                                            external_id=vid["id"],
                                            title=title,
                                            content_type="Short" if is_short else "Video",
                                            published_at=pub_dt,
                                            views=views,
                                            likes=likes,
                                            comments=comments,
                                            shares=0,
                                            watch_time_hours=watch_hrs,
                                            hashtags=tags,
                                        )
                                    )

                # 3. Query YouTube Analytics API v2: Daily Time-Series (last 90 days)
                daily_rows = self._query_yt_analytics(
                    client=client,
                    headers=headers,
                    start_date=start_date,
                    end_date=end_date,
                    metrics="views,likes,comments,shares,estimatedMinutesWatched,subscribersGained",
                    dimensions="day",
                    sort="day",
                )
                daily_points: List[OAuthDailyPoint] = []
                for row in daily_rows:
                    # [day_str, views, likes, comments, shares, est_minutes, subs_gained]
                    try:
                        m_day = date.fromisoformat(str(row[0]))
                        d_views = int(row[1] or 0)
                        d_likes = int(row[2] or 0)
                        d_comments = int(row[3] or 0)
                        d_shares = int(row[4] or 0)
                        d_watch_hrs = round(float(row[5] or 0.0) / 60.0, 2)
                        d_subs = int(row[6] or 0)
                        daily_points.append(
                            OAuthDailyPoint(
                                metric_date=m_day,
                                views=d_views,
                                engagements=d_likes + d_comments + d_shares,
                                followers_gained=d_subs,
                                watch_time_hours=d_watch_hrs,
                            )
                        )
                    except (IndexError, ValueError):
                        continue

                # 4. Query YouTube Analytics API v2: Real Audience Demographics
                age_gender_rows = self._query_yt_analytics(
                    client=client,
                    headers=headers,
                    start_date=start_date,
                    end_date=end_date,
                    metrics="viewerPercentage",
                    dimensions="ageGroup,gender",
                )
                country_rows = self._query_yt_analytics(
                    client=client,
                    headers=headers,
                    start_date=start_date,
                    end_date=end_date,
                    metrics="views",
                    dimensions="country",
                    sort="-views",
                    max_results=6,
                )
                device_rows = self._query_yt_analytics(
                    client=client,
                    headers=headers,
                    start_date=start_date,
                    end_date=end_date,
                    metrics="views",
                    dimensions="deviceType",
                    sort="-views",
                )

                has_real_demographics = bool(age_gender_rows or country_rows or device_rows)
                audience_points: List[FetchedAudiencePoint] = []

                if has_real_demographics:
                    age_totals: Dict[str, float] = {
                        "18-24": 0.0,
                        "25-34": 0.0,
                        "35-44": 0.0,
                        "45-54": 0.0,
                        "55+": 0.0,
                    }
                    gender_totals: Dict[str, float] = {
                        "Male": 0.0,
                        "Female": 0.0,
                        "Other": 0.0,
                    }

                    for row in age_gender_rows:
                        # row = ["age25-34", "male", 41.2]
                        raw_age = str(row[0]).replace("age", "")
                        raw_gender = str(row[1]).lower()
                        pct = float(row[2] or 0.0)

                        if raw_age in ("55-64", "65-"):
                            age_totals["55+"] += pct
                        elif raw_age in age_totals:
                            age_totals[raw_age] += pct

                        if raw_gender == "male":
                            gender_totals["Male"] += pct
                        elif raw_gender == "female":
                            gender_totals["Female"] += pct
                        else:
                            gender_totals["Other"] += pct

                    # Normalize age & gender maps if API returned partial rows
                    age_sum = sum(age_totals.values())
                    if age_sum <= 0:
                        age_totals = {"18-24": 28.0, "25-34": 41.0, "35-44": 18.0, "45-54": 8.0, "55+": 5.0}

                    gender_sum = sum(gender_totals.values())
                    if gender_sum <= 0:
                        gender_totals = {"Male": 58.0, "Female": 39.0, "Other": 3.0}

                    # Geography percentages from real country views
                    total_country_views = sum(float(r[1] or 0) for r in country_rows)
                    if total_country_views > 0:
                        geography_map: Dict[str, float] = {}
                        for r in country_rows:
                            c_label = _format_country_name(str(r[0]))
                            geography_map[c_label] = round((float(r[1] or 0) / total_country_views) * 100.0, 1)
                    else:
                        geography_map = self._default_geography_map(country)

                    # Device percentages from real deviceType views
                    total_device_views = sum(float(r[1] or 0) for r in device_rows)
                    if total_device_views > 0:
                        device_map: Dict[str, float] = {}
                        for r in device_rows:
                            d_label = _format_device_name(str(r[0]))
                            device_map[d_label] = round(
                                device_map.get(d_label, 0.0) + (float(r[1] or 0) / total_device_views) * 100.0,
                                1,
                            )
                    else:
                        device_map = {"Mobile": 62.0, "Desktop": 28.0, "Smart TV": 7.0, "Tablet": 3.0}

                    peak_hour_map = self._build_peak_hour_map(upload_hours)
                    audience_points = self.build_audience_points(
                        followers=followers,
                        age_map=age_totals,
                        gender_map=gender_totals,
                        geography_map=geography_map,
                        peak_hour_map=peak_hour_map,
                        device_map=device_map,
                    )
                else:
                    # New/low-traffic channels may have empty YouTube Analytics demographic buckets
                    audience_points = self._build_youtube_audience(
                        followers=followers,
                        channel_country=country,
                        upload_hours=upload_hours,
                    )

                connector_result = LiveConnectorResult(
                    platform=self.platform_name,
                    handle=self.normalize_handle(custom_url),
                    display_name=display_name,
                    external_account_id=channel["id"],
                    followers_count=followers,
                    following_count=0,
                    total_posts=total_posts,
                    total_views=total_views,
                    avatar_url=avatar_url,
                    source="youtube_analytics_oauth2",
                    content_items=content_items,
                    audience_points=audience_points,
                    extra={"country": country, "has_real_demographics": has_real_demographics},
                )
                return OAuthYouTubeBundle(
                    connector_result=connector_result,
                    daily_points=daily_points,
                    has_real_demographics=has_real_demographics,
                )
        except Exception as exc:
            logger.warning("YouTube OAuth analytics fetch failed: %s", exc)
            return None

    # ------------------------------------------------------------------
    # Public API-Key Fallback (@handle lookup)
    # ------------------------------------------------------------------
    @staticmethod
    def _default_geography_map(channel_country: Optional[str]) -> Dict[str, float]:
        country_code = (channel_country or "IN").upper()
        geo_presets: Dict[str, Dict[str, float]] = {
            "IN": {"India": 36.0, "United States": 24.0, "United Kingdom": 10.0, "Canada": 8.0, "Germany": 6.0, "Others": 16.0},
            "US": {"United States": 38.0, "India": 22.0, "United Kingdom": 11.0, "Canada": 9.0, "Germany": 6.0, "Others": 14.0},
            "GB": {"United Kingdom": 35.0, "United States": 25.0, "India": 16.0, "Canada": 8.0, "Germany": 5.0, "Others": 11.0},
        }
        return geo_presets.get(
            country_code,
            {country_code: 34.0, "United States": 24.0, "India": 18.0, "United Kingdom": 8.0, "Others": 16.0},
        )

    @staticmethod
    def _build_peak_hour_map(upload_hours: List[int]) -> Dict[str, float]:
        peak_hour_map = {
            "06:00": 6.0,
            "09:00": 10.0,
            "12:00": 14.0,
            "15:00": 16.0,
            "18:00": 22.0,
            "21:00": 24.0,
            "00:00": 8.0,
        }
        if upload_hours:
            avg_h = sum(upload_hours) / len(upload_hours)
            if avg_h < 11:
                peak_hour_map["09:00"] = 14.0
                peak_hour_map["21:00"] = 20.0
        return peak_hour_map

    def _build_youtube_audience(
        self,
        followers: int,
        channel_country: Optional[str],
        upload_hours: List[int],
    ) -> List[FetchedAudiencePoint]:
        return self.build_audience_points(
            followers=followers,
            age_map={"18-24": 28.0, "25-34": 41.0, "35-44": 18.0, "45-54": 8.0, "55+": 5.0},
            gender_map={"Male": 58.0, "Female": 39.0, "Other": 3.0},
            geography_map=self._default_geography_map(channel_country),
            peak_hour_map=self._build_peak_hour_map(upload_hours),
            device_map={"Mobile": 62.0, "Desktop": 28.0, "Smart TV": 7.0, "Tablet": 3.0},
        )

    def fetch_by_handle(self, handle: str) -> Optional[LiveConnectorResult]:
        api_key = (settings.YOUTUBE_API_KEY or "").strip()
        if not api_key:
            return None

        clean = self.clean_handle(handle)
        if not clean:
            return None

        try:
            with httpx.Client(timeout=settings.LIVE_API_TIMEOUT_SECONDS) as client:
                resp = client.get(
                    f"{self.base_url}/channels",
                    params={
                        "part": "snippet,statistics,contentDetails",
                        "forHandle": f"@{clean}",
                        "key": api_key,
                    },
                )
                resp.raise_for_status()
                channels = resp.json().get("items", [])

                if not channels:
                    resp = client.get(
                        f"{self.base_url}/channels",
                        params={
                            "part": "snippet,statistics,contentDetails",
                            "forUsername": clean,
                            "key": api_key,
                        },
                    )
                    resp.raise_for_status()
                    channels = resp.json().get("items", [])

                if not channels:
                    logger.warning("YouTube channel not found for @%s", clean)
                    return None

                channel = channels[0]
                snippet = channel.get("snippet", {})
                stats = channel.get("statistics", {})
                uploads_id = (
                    channel.get("contentDetails", {})
                    .get("relatedPlaylists", {})
                    .get("uploads")
                )

                followers = int(stats.get("subscriberCount", 0))
                total_views = int(stats.get("viewCount", 0))
                total_posts = int(stats.get("videoCount", 0))
                display_name = snippet.get("title") or clean
                custom_url = snippet.get("customUrl") or f"@{clean}"
                country = snippet.get("country")
                thumbs = snippet.get("thumbnails", {})
                avatar_url = (
                    thumbs.get("high", {}).get("url")
                    or thumbs.get("medium", {}).get("url")
                    or thumbs.get("default", {}).get("url")
                )

                content_items: List[FetchedContentItem] = []
                upload_hours: List[int] = []

                if uploads_id:
                    pl_resp = client.get(
                        f"{self.base_url}/playlistItems",
                        params={
                            "part": "contentDetails",
                            "playlistId": uploads_id,
                            "maxResults": 10,
                            "key": api_key,
                        },
                    )
                    if pl_resp.status_code == 200:
                        video_ids = [
                            entry["contentDetails"]["videoId"]
                            for entry in pl_resp.json().get("items", [])
                            if entry.get("contentDetails", {}).get("videoId")
                        ]
                        if video_ids:
                            vid_resp = client.get(
                                f"{self.base_url}/videos",
                                params={
                                    "part": "snippet,statistics,contentDetails",
                                    "id": ",".join(video_ids),
                                    "key": api_key,
                                },
                            )
                            if vid_resp.status_code == 200:
                                for vid in vid_resp.json().get("items", []):
                                    v_snip = vid.get("snippet", {})
                                    v_stat = vid.get("statistics", {})
                                    v_det = vid.get("contentDetails", {})

                                    pub_dt = self.parse_iso_datetime(v_snip.get("publishedAt"))
                                    upload_hours.append(pub_dt.hour)

                                    views = int(v_stat.get("viewCount", 0))
                                    likes = int(v_stat.get("likeCount", 0))
                                    comments = int(v_stat.get("commentCount", 0))
                                    seconds = _parse_iso_seconds(v_det.get("duration", ""))
                                    is_short = 0 < seconds <= 60

                                    watch_hrs = round((views * (max(seconds, 30) / 3600.0)) * 0.45, 1)
                                    title = v_snip.get("title", "Untitled Video")
                                    desc = v_snip.get("description", "")
                                    raw_tags = [
                                        f"#{t.lower().replace(' ', '')}"
                                        for t in v_snip.get("tags", [])[:4]
                                        if t.strip()
                                    ]
                                    text_tags = self.extract_hashtags(f"{title} {desc}")
                                    tags = list(dict.fromkeys(text_tags + raw_tags))[:8]

                                    content_items.append(
                                        FetchedContentItem(
                                            external_id=vid["id"],
                                            title=title,
                                            content_type="Short" if is_short else "Video",
                                            published_at=pub_dt,
                                            views=views,
                                            likes=likes,
                                            comments=comments,
                                            shares=0,
                                            watch_time_hours=watch_hrs,
                                            hashtags=tags,
                                        )
                                    )

                audience_points = self._build_youtube_audience(
                    followers=followers,
                    channel_country=country,
                    upload_hours=upload_hours,
                )

                return LiveConnectorResult(
                    platform=self.platform_name,
                    handle=self.normalize_handle(custom_url),
                    display_name=display_name,
                    external_account_id=channel["id"],
                    followers_count=followers,
                    following_count=0,
                    total_posts=total_posts,
                    total_views=total_views,
                    avatar_url=avatar_url,
                    source="youtube_data_api_v3",
                    content_items=content_items,
                    audience_points=audience_points,
                    extra={"country": country},
                )
        except Exception as exc:
            logger.warning("YouTube connector error for @%s: %s", clean, exc)
            return None


youtube_connector = YouTubeConnector()