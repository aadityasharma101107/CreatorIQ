from datetime import datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field


class ReportCatalogItem(BaseModel):
    id: str
    title: str
    description: str
    category: str
    available_formats: List[str] = Field(
        default_factory=lambda: ["pdf", "csv", "xlsx"]
    )


class ReportKpiItem(BaseModel):
    label: str
    value: str


class ReportPreviewResponse(BaseModel):
    report_type: str
    title: str
    generated_at: datetime
    date_range: str
    platform: Optional[str] = None
    summary_kpis: List[ReportKpiItem] = Field(default_factory=list)
    columns: List[str] = Field(default_factory=list)
    rows: List[Dict[str, Any]] = Field(default_factory=list)
