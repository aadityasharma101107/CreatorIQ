import logging
from typing import Dict, List, Optional

import httpx

from app.core.config import settings
from .base_connector import (
    BaseSocialConnector,
    FetchedAudiencePoint,
    FetchedContentItem,
    LiveConnectorResult,
)

logger = logging.getLogger(__name__)


class XTwitterConnector(BaseSocialConnector):
    platform_name = "x"
    base_url = "https://api.x.com/2"

    def _build_x_audience(
        self,
        followers: int,
        location: Optional[str],
        post_hours: List[int],
    ) -> List[FetchedAudiencePoint]:
        loc = (location or "").lower()
        if "india" in loc or "bangalore" in loc or "bengaluru" in loc or "mumbai" in loc or "delhi" in loc:
            geography_map: Dict[str, float] = {
                "India": 38.0,
                "United States": 28.0,
                "United Kingdom": 11.0,
                "Canada": 7.0,
                "Germany": 5.0,
                "Others": 11.0,
            }
        else:
            geography_map = {
                "United States": 35.0,
                "India": 29.0,
                "United Kingdom": 12.0,
                "Canada": 8.0,
                "Germany": 5.0,
                "Others": 11.0,
            }

        peak_hour_map = {
            "06:00": 7.0,
            "09:00": 15.0,
            "12:00": 18.0,
            "15:00": 17.0,
            "18:00": 20.0,
            "21:00": 16.0,
            "00:00": 7.0,
        }
        if post_hours:
            avg_h = sum(post_hours) / len(post_hours)
            if avg_h >= 17:
                peak_hour_map["18:00"] = 23.0
                peak_hour_map["12:00"] = 15.0

        return self.build_audience_points(
            followers=followers,
            age_map={"18-24": 31.0, "25-34": 43.0, "35-44": 17.0, "45-54": 6.0, "55+": 3.0},
            gender_map={"Male": 64.0, "Female": 33.0, "Other": 3.0},
            geography_map=geography_map,
            peak_hour_map=peak_hour_map,
            device_map={"Mobile": 68.0, "Desktop": 29.0, "Tablet": 3.0},
        )

    def fetch_by_handle(self, handle: str) -> Optional[LiveConnectorResult]:
        bearer = (settings.X_BEARER_TOKEN or "").strip()
        if not bearer:
            return None

        clean = self.clean_handle(handle)
        if not clean:
            return None

        headers = {"Authorization": f"Bearer {bearer}"}

        try:
            with httpx.Client(timeout=settings.LIVE_API_TIMEOUT_SECONDS, headers=headers) as client:
                user_resp = client.get(
                    f"{self.base_url}/users/by/username/{clean}",
                    params={
                        "user.fields": "public_metrics,profile_image_url,location,description",
                    },
                )
                user_resp.raise_for_status()
                user_data = user_resp.json().get("data")
                if not user_data:
                    logger.warning("X user not found for @%s", clean)
                    return None

                metrics = user_data.get("public_metrics", {})
                followers = int(metrics.get("followers_count", 0))
                following = int(metrics.get("following_count", 0))
                total_posts = int(metrics.get("tweet_count", 0))
                user_id = str(user_data["id"])

                content_items: List[FetchedContentItem] = []
                post_hours: List[int] = []
                total_views = 0

                tweets_resp = client.get(
                    f"{self.base_url}/users/{user_id}/tweets",
                    params={
                        "max_results": 10,
                        "tweet.fields": "created_at,public_metrics,entities",
                        "exclude": "retweets,replies",
                    },
                )
                if tweets_resp.status_code == 200:
                    for tw in tweets_resp.json().get("data", []):
                        t_metrics = tw.get("public_metrics", {})
                        pub_dt = self.parse_iso_datetime(tw.get("created_at"))
                        post_hours.append(pub_dt.hour)

                        impressions = int(t_metrics.get("impression_count", 0))
                        likes = int(t_metrics.get("like_count", 0))
                        replies = int(t_metrics.get("reply_count", 0))
                        reposts = int(t_metrics.get("retweet_count", 0))
                        views = impressions if impressions > 0 else max((likes + replies + reposts) * 28, int(followers * 0.08))
                        total_views += views

                        text = tw.get("text", "")
                        is_thread = "1/" in text or "thread" in text.lower()

                        content_items.append(
                            FetchedContentItem(
                                external_id=str(tw["id"]),
                                title=text.splitlines()[0][:100] or "X Post",
                                content_type="Thread" if is_thread else "Post",
                                published_at=pub_dt,
                                views=views,
                                likes=likes,
                                comments=replies,
                                shares=reposts,
                                watch_time_hours=round(views * 0.003, 1),
                                hashtags=self.extract_hashtags(text),
                            )
                        )

                audience_points = self._build_x_audience(
                    followers=followers,
                    location=user_data.get("location"),
                    post_hours=post_hours,
                )

                return LiveConnectorResult(
                    platform=self.platform_name,
                    handle=self.normalize_handle(user_data.get("username", clean)),
                    display_name=user_data.get("name") or clean,
                    external_account_id=user_id,
                    followers_count=followers,
                    following_count=following,
                    total_posts=total_posts,
                    total_views=total_views,
                    avatar_url=user_data.get("profile_image_url"),
                    source="x_api_v2",
                    content_items=content_items,
                    audience_points=audience_points,
                    extra={"location": user_data.get("location")},
                )
        except Exception as exc:
            logger.warning("X connector error for @%s: %s", clean, exc)
            return None


x_twitter_connector = XTwitterConnector()