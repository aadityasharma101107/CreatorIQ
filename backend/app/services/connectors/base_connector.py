from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from datetime import datetime, timezone
import re
from typing import Any, Dict, List, Optional


@dataclass
class FetchedContentItem:
    external_id: str
    title: str
    content_type: str
    published_at: datetime
    views: int = 0
    likes: int = 0
    comments: int = 0
    shares: int = 0
    watch_time_hours: float = 0.0
    hashtags: List[str] = field(default_factory=list)


@dataclass
class FetchedAudiencePoint:
    """Matches AudienceDemographic columns: dimension_type, dimension_key, audience_count, percentage, engagement_score."""
    dimension_type: str  # "age_group" | "gender" | "geography" | "peak_hour" | "device"
    dimension_key: str
    audience_count: int
    percentage: float
    engagement_score: float = 0.0


@dataclass
class LiveConnectorResult:
    platform: str
    handle: str
    display_name: str
    external_account_id: str
    followers_count: int
    following_count: int = 0
    total_posts: int = 0
    total_views: int = 0
    avatar_url: Optional[str] = None
    source: str = "live_api"
    content_items: List[FetchedContentItem] = field(default_factory=list)
    audience_points: List[FetchedAudiencePoint] = field(default_factory=list)
    extra: Dict[str, Any] = field(default_factory=dict)


class BaseSocialConnector(ABC):
    platform_name: str = ""

    @staticmethod
    def clean_handle(handle: str) -> str:
        return handle.strip().lstrip("@").strip()

    @staticmethod
    def normalize_handle(handle: str) -> str:
        cleaned = handle.strip().lstrip("@").strip()
        return f"@{cleaned}" if cleaned else "@creator"

    @staticmethod
    def extract_hashtags(text: Optional[str], limit: int = 8) -> List[str]:
        if not text:
            return []
        matches = re.findall(r"#([A-Za-z0-9_]+)", text)
        seen = set()
        result: List[str] = []
        for tag in matches:
            lower = f"#{tag.lower()}"
            if lower not in seen:
                seen.add(lower)
                result.append(lower)
            if len(result) >= limit:
                break
        return result

    @staticmethod
    def parse_iso_datetime(value: Optional[str]) -> datetime:
        if not value:
            return datetime.now(timezone.utc)
        try:
            dt = datetime.fromisoformat(value.replace("Z", "+00:00"))
            return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)
        except ValueError:
            return datetime.now(timezone.utc)

    @staticmethod
    def build_audience_points(
        followers: int,
        age_map: Dict[str, float],
        gender_map: Dict[str, float],
        geography_map: Dict[str, float],
        peak_hour_map: Dict[str, float],
        device_map: Dict[str, float],
    ) -> List[FetchedAudiencePoint]:
        """Build FetchedAudiencePoint rows aligned with AudienceDemographic dimensions."""
        base_pop = max(followers, 1000)
        points: List[FetchedAudiencePoint] = []

        dimension_sets = [
            ("age_group", age_map, False),
            ("gender", gender_map, False),
            ("geography", geography_map, False),
            ("peak_hour", peak_hour_map, True),
            ("device", device_map, False),
        ]

        for dim_type, buckets, is_hour in dimension_sets:
            for key, pct in buckets.items():
                clean_pct = round(float(pct), 1)
                count = int(round((base_pop * clean_pct) / 100.0))
                eng_score = round(min(9.5, max(2.5, clean_pct * 0.35)), 2) if is_hour else 0.0
                points.append(
                    FetchedAudiencePoint(
                        dimension_type=dim_type,
                        dimension_key=key,
                        audience_count=count,
                        percentage=clean_pct,
                        engagement_score=eng_score,
                    )
                )
        return points

    @abstractmethod
    def fetch_by_handle(self, handle: str) -> Optional[LiveConnectorResult]:
        """Fetch live profile, recent content, and audience breakdown by handle; return None on fallback."""
        raise NotImplementedError