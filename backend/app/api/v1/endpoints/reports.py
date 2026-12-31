from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from app.api.deps import require_permission
from app.db.session import get_db
from app.models.user import User
from app.schemas.reports import ReportCatalogItem, ReportPreviewResponse
from app.services.reports_services import (
    build_report_data,
    export_report_csv,
    export_report_excel,
    export_report_pdf,
    list_available_reports,
)

router = APIRouter()


@router.get(
    "",
    response_model=List[ReportCatalogItem],
    status_code=status.HTTP_200_OK,
    summary="List available reports",
)
def get_reports_catalog(
    current_user: User = Depends(require_permission("reports:export")),
) -> List[ReportCatalogItem]:
    return list_available_reports()


@router.get(
    "/{report_type}/preview",
    response_model=ReportPreviewResponse,
    status_code=status.HTTP_200_OK,
    summary="Preview report data in JSON before exporting",
)
def preview_report(
    report_type: str,
    platform: Optional[str] = Query(default=None),
    range: str = Query(default="30d", description="7d, 30d, 90d, or all"),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_permission("reports:export")),
) -> ReportPreviewResponse:
    try:
        return build_report_data(
            db=db,
            user=current_user,
            report_type=report_type,
            platform=platform,
            date_range=range,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)
        )


@router.get(
    "/{report_type}/export",
    status_code=status.HTTP_200_OK,
    summary="Export report as PDF, CSV, or Excel (.xlsx)",
)
def export_report(
    report_type: str,
    format: str = Query(default="pdf", description="pdf, csv, or xlsx"),
    platform: Optional[str] = Query(default=None),
    range: str = Query(default="30d", description="7d, 30d, 90d, or all"),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_permission("reports:export")),
):
    try:
        report_data = build_report_data(
            db=db,
            user=current_user,
            report_type=report_type,
            platform=platform,
            date_range=range,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)
        )

    fmt = format.lower().strip()
    filename_base = f"creatoriq_{report_data.report_type}_{range}"

    if fmt == "csv":
        stream = export_report_csv(report_data)
        return StreamingResponse(
            stream,
            media_type="text/csv",
            headers={"Content-Disposition": f'attachment; filename="{filename_base}.csv"'},
        )
    if fmt in ("xlsx", "excel"):
        stream = export_report_excel(report_data)
        return StreamingResponse(
            stream,
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            headers={"Content-Disposition": f'attachment; filename="{filename_base}.xlsx"'},
        )
    if fmt == "pdf":
        stream = export_report_pdf(report_data)
        return StreamingResponse(
            stream,
            media_type="application/pdf",
            headers={"Content-Disposition": f'attachment; filename="{filename_base}.pdf"'},
        )

    raise HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST,
        detail="Unsupported format. Use 'pdf', 'csv', or 'xlsx'.",
    )
