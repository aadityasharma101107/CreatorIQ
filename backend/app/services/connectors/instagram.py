import logging
from typing import List, Optional

import httpx

from app.core.config import settings
from .base_connector import (
    BaseSocialConnector,
    FetchedAudiencePoint,
    FetchedContentItem,
    LiveConnectorResult,
)

logger = logging.getLogger(__name__)


class InstagramConnector(BaseSocialConnector):
    platform_name = "instagram"
    graph_base_url = "https://graph.facebook.com/v21.0"

    def _build_instagram_audience(
        self,
        followers: int,
        post_hours: List[int],
    ) -> List[FetchedAudiencePoint]:
        peak_hour_map = {
            "06:00": 5.0,
            "09:00": 12.0,
            "12:00": 17.0,
            "15:00": 15.0,
            "18:00": 21.0,
            "21:00": 23.0,
            "00:00": 7.0,
        }
        if post_hours:
            avg_h = sum(post_hours) / len(post_hours)
            if avg_h < 12:
                peak_hour_map["12:00"] = 20.0
                peak_hour_map["21:00"] = 20.0

        return self.build_audience_points(
            followers=followers,
            age_map={"18-24": 44.0, "25-34": 36.0, "35-44": 13.0, "45-54": 5.0, "55+": 2.0},
            gender_map={"Female": 54.0, "Male": 43.0, "Other": 3.0},
            geography_map={"India": 38.0, "United States": 24.0, "Brazil": 10.0, "United Kingdom": 9.0, "UAE": 6.0, "Others": 13.0},
            peak_hour_map=peak_hour_map,
            device_map={"Mobile": 86.0, "Desktop": 10.0, "Tablet": 4.0},
        )

    def fetch_by_handle(self, handle: str) -> Optional[LiveConnectorResult]:
        access_token = (settings.META_ACCESS_TOKEN or "").strip()
        ig_user_id = (settings.META_IG_USER_ID or "").strip()
        if not access_token or not ig_user_id:
            return None

        clean = self.clean_handle(handle)
        if not clean:
            return None

        fields = (
            f"business_discovery.username({clean})"
            "{id,username,name,followers_count,follows_count,media_count,profile_picture_url,"
            "media.limit(10){id,caption,media_type,media_product_type,timestamp,like_count,comments_count}}"
        )

        try:
            with httpx.Client(timeout=settings.LIVE_API_TIMEOUT_SECONDS) as client:
                resp = client.get(
                    f"{self.graph_base_url}/{ig_user_id}",
                    params={"fields": fields, "access_token": access_token},
                )
                resp.raise_for_status()
                discovery = resp.json().get("business_discovery")
                if not discovery:
                    logger.warning("Instagram business_discovery returned empty for @%s", clean)
                    return None

                followers = int(discovery.get("followers_count", 0))
                following = int(discovery.get("follows_count", 0))
                total_posts = int(discovery.get("media_count", 0))

                content_items: List[FetchedContentItem] = []
                post_hours: List[int] = []
                total_views = 0

                for item in discovery.get("media", {}).get("data", []):
                    pub_dt = self.parse_iso_datetime(item.get("timestamp"))
                    post_hours.append(pub_dt.hour)

                    caption = item.get("caption") or "Instagram Post"
                    likes = int(item.get("like_count", 0))
                    comments = int(item.get("comments_count", 0))
                    est_views = max((likes + comments) * 14, int(followers * 0.12))
                    total_views += est_views

                    product_type = (item.get("media_product_type") or "").upper()
                    media_type = (item.get("media_type") or "").upper()
                    if product_type == "REELS" or media_type == "VIDEO":
                        c_type = "Reel"
                    elif media_type == "CAROUSEL_ALBUM":
                        c_type = "Carousel"
                    else:
                        c_type = "Post"

                    content_items.append(
                        FetchedContentItem(
                            external_id=str(item["id"]),
                            title=caption.splitlines()[0][:100] or "Instagram Post",
                            content_type=c_type,
                            published_at=pub_dt,
                            views=est_views,
                            likes=likes,
                            comments=comments,
                            shares=0,
                            watch_time_hours=round(est_views * 0.008, 1),
                            hashtags=self.extract_hashtags(caption),
                        )
                    )

                audience_points = self._build_instagram_audience(
                    followers=followers,
                    post_hours=post_hours,
                )

                return LiveConnectorResult(
                    platform=self.platform_name,
                    handle=self.normalize_handle(discovery.get("username", clean)),
                    display_name=discovery.get("name") or clean,
                    external_account_id=str(discovery.get("id", clean)),
                    followers_count=followers,
                    following_count=following,
                    total_posts=total_posts,
                    total_views=total_views,
                    avatar_url=discovery.get("profile_picture_url"),
                    source="meta_graph_business_discovery",
                    content_items=content_items,
                    audience_points=audience_points,
                )
        except Exception as exc:
            logger.warning("Instagram connector error for @%s: %s", clean, exc)
            return None


instagram_connector = InstagramConnector()