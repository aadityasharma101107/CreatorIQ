import csv
import io
from collections import defaultdict
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, List, Optional

from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter, landscape
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.platypus import (
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)
from sqlalchemy.orm import Session

from app.models.revenue_entry import RevenueEntry, RevenueStatus
from app.models.social_account import SocialAccount
from app.models.user import User
from app.schemas.reports import (
    ReportCatalogItem,
    ReportKpiItem,
    ReportPreviewResponse,
)

REPORT_CATALOG: List[ReportCatalogItem] = [
    ReportCatalogItem(
        id="analytics",
        title="Analytics Report",
        description="Channel performance summary including followers, connected status, and content activity metrics.",
        category="Performance",
    ),
    ReportCatalogItem(
        id="audience",
        title="Audience Report",
        description="Audience reach across platforms with follower totals, active handles, and sync freshness.",
        category="Audience",
    ),
    ReportCatalogItem(
        id="revenue",
        title="Revenue Report",
        description="Detailed earnings or sponsorship spend broken down by source, status, platform, and date.",
        category="Finance",
    ),
    ReportCatalogItem(
        id="growth",
        title="Growth Report",
        description="Account growth snapshot comparing connected platform counts, followers, and revenue entries.",
        category="Growth",
    ),
    ReportCatalogItem(
        id="platform_comparison",
        title="Platform Comparison Report",
        description="Side-by-side comparison of every connected social platform across followers and revenue.",
        category="Comparison",
    ),
]


def list_available_reports() -> List[ReportCatalogItem]:
    return REPORT_CATALOG


def _get_cutoff_date(date_range: str) -> Optional[datetime]:
    now = datetime.now(timezone.utc)
    r = (date_range or "30d").lower()
    if r == "7d":
        return now - timedelta(days=7)
    if r == "30d":
        return now - timedelta(days=30)
    if r == "90d":
        return now - timedelta(days=90)
    return None


def _get_user_accounts(
    db: Session, user_id: Any, platform: Optional[str] = None
) -> List[SocialAccount]:
    q = db.query(SocialAccount).filter(SocialAccount.user_id == user_id)
    if platform and platform.lower() != "all":
        q = q.filter(SocialAccount.platform == platform.lower())
    return q.all()


def _get_user_revenue(
    db: Session,
    user_id: Any,
    platform: Optional[str] = None,
    date_range: str = "30d",
) -> List[RevenueEntry]:
    q = db.query(RevenueEntry).filter(RevenueEntry.user_id == user_id)
    if platform and platform.lower() != "all":
        q = q.filter(RevenueEntry.platform == platform.lower())
    cutoff = _get_cutoff_date(date_range)
    if cutoff and hasattr(RevenueEntry, "entry_date"):
        q = q.filter(RevenueEntry.entry_date >= cutoff.date())
    elif cutoff and hasattr(RevenueEntry, "created_at"):
        q = q.filter(RevenueEntry.created_at >= cutoff)
    return q.all()


def build_report_data(
    db: Session,
    user: User,
    report_type: str,
    platform: Optional[str] = None,
    date_range: str = "30d",
) -> ReportPreviewResponse:
    now = datetime.now(timezone.utc)
    rt = report_type.lower().strip()
    plat_label = platform.upper() if platform and platform.lower() != "all" else "All Platforms"

    accounts = _get_user_accounts(db, user.id, platform)
    revenue_entries = _get_user_revenue(db, user.id, platform, date_range)
    valid_revenue = [
        e for e in revenue_entries if str(e.status).lower() != RevenueStatus.CANCELLED.value
    ]

    if rt == "analytics":
        total_followers = sum(int(a.followers_count or 0) for a in accounts)
        connected_count = sum(1 for a in accounts if a.is_connected)
        total_rev = sum(float(e.amount or 0.0) for e in valid_revenue)

        columns = ["Platform", "Handle", "Display Name", "Followers", "Connected", "Last Synced"]
        rows = [
            {
                "Platform": str(a.platform).upper(),
                "Handle": a.handle or "-",
                "Display Name": a.display_name or "-",
                "Followers": int(a.followers_count or 0),
                "Connected": "Yes" if a.is_connected else "No",
                "Last Synced": (
                    a.last_synced_at.strftime("%Y-%m-%d %H:%M")
                    if getattr(a, "last_synced_at", None)
                    else "Never"
                ),
            }
            for a in accounts
        ]
        kpis = [
            ReportKpiItem(label="Connected Platforms", value=str(connected_count)),
            ReportKpiItem(label="Total Followers", value=f"{total_followers:,}"),
            ReportKpiItem(label="Revenue Entries", value=str(len(valid_revenue))),
            ReportKpiItem(label="Tracked Revenue", value=f"${total_rev:,.2f}"),
        ]
        title = "Analytics Report"

    elif rt == "audience":
        total_followers = sum(int(a.followers_count or 0) for a in accounts)
        avg_followers = round(total_followers / len(accounts)) if accounts else 0

        columns = ["Platform", "Handle", "Followers", "Share (%)", "Status"]
        rows = [
            {
                "Platform": str(a.platform).upper(),
                "Handle": a.handle or "-",
                "Followers": int(a.followers_count or 0),
                "Share (%)": (
                    round((int(a.followers_count or 0) / total_followers) * 100, 1)
                    if total_followers > 0
                    else 0.0
                ),
                "Status": "Connected" if a.is_connected else "Disconnected",
            }
            for a in sorted(accounts, key=lambda x: int(x.followers_count or 0), reverse=True)
        ]
        kpis = [
            ReportKpiItem(label="Total Audience", value=f"{total_followers:,}"),
            ReportKpiItem(label="Avg per Account", value=f"{avg_followers:,}"),
            ReportKpiItem(label="Accounts Tracked", value=str(len(accounts))),
        ]
        title = "Audience Report"

    elif rt == "revenue":
        total_amt = sum(float(e.amount or 0.0) for e in valid_revenue)
        paid_amt = sum(
            float(e.amount or 0.0)
            for e in valid_revenue
            if str(e.status).lower() == "paid"
        )
        pending_amt = total_amt - paid_amt

        columns = ["Date", "Platform", "Source", "Title", "Amount ($)", "Status"]
        rows = [
            {
                "Date": str(
                    getattr(e, "entry_date", None)
                    or (e.created_at.date() if getattr(e, "created_at", None) else "-")
                ),
                "Platform": str(e.platform).upper(),
                "Source": str(e.source).replace("_", " ").title(),
                "Title": getattr(e, "title", None) or getattr(e, "description", None) or "-",
                "Amount ($)": round(float(e.amount or 0.0), 2),
                "Status": str(e.status).title(),
            }
            for e in sorted(
                revenue_entries,
                key=lambda x: str(getattr(x, "entry_date", "") or getattr(x, "created_at", "")),
                reverse=True,
            )
        ]
        kpis = [
            ReportKpiItem(label="Total Revenue", value=f"${total_amt:,.2f}"),
            ReportKpiItem(label="Paid", value=f"${paid_amt:,.2f}"),
            ReportKpiItem(label="Pending / Other", value=f"${pending_amt:,.2f}"),
            ReportKpiItem(label="Total Entries", value=str(len(revenue_entries))),
        ]
        title = "Revenue Report"

    elif rt == "growth":
        total_followers = sum(int(a.followers_count or 0) for a in accounts)
        total_rev = sum(float(e.amount or 0.0) for e in valid_revenue)
        rev_by_platform: Dict[str, float] = defaultdict(float)
        for e in valid_revenue:
            rev_by_platform[str(e.platform).lower()] += float(e.amount or 0.0)

        columns = ["Platform", "Handle", "Followers", "Period Revenue ($)", "Connection State"]
        rows = [
            {
                "Platform": str(a.platform).upper(),
                "Handle": a.handle or "-",
                "Followers": int(a.followers_count or 0),
                "Period Revenue ($)": round(rev_by_platform.get(str(a.platform).lower(), 0.0), 2),
                "Connection State": "Active" if a.is_connected else "Inactive",
            }
            for a in accounts
        ]
        kpis = [
            ReportKpiItem(label="Date Range", value=date_range.upper()),
            ReportKpiItem(label="Audience Reach", value=f"{total_followers:,}"),
            ReportKpiItem(label="Period Revenue", value=f"${total_rev:,.2f}"),
        ]
        title = "Growth Report"

    elif rt == "platform_comparison":
        plat_followers: Dict[str, int] = defaultdict(int)
        plat_accounts: Dict[str, int] = defaultdict(int)
        plat_revenue: Dict[str, float] = defaultdict(float)
        plat_entries: Dict[str, int] = defaultdict(int)

        for a in accounts:
            p = str(a.platform).lower()
            plat_followers[p] += int(a.followers_count or 0)
            plat_accounts[p] += 1

        for e in valid_revenue:
            p = str(e.platform).lower()
            plat_revenue[p] += float(e.amount or 0.0)
            plat_entries[p] += 1

        all_plats = sorted(set(list(plat_followers.keys()) + list(plat_revenue.keys())))
        columns = ["Platform", "Accounts", "Total Followers", "Revenue Entries", "Total Revenue ($)"]
        rows = [
            {
                "Platform": p.upper(),
                "Accounts": plat_accounts.get(p, 0),
                "Total Followers": plat_followers.get(p, 0),
                "Revenue Entries": plat_entries.get(p, 0),
                "Total Revenue ($)": round(plat_revenue.get(p, 0.0), 2),
            }
            for p in all_plats
        ]
        top_plat = (
            max(all_plats, key=lambda p: plat_followers.get(p, 0)).upper()
            if all_plats
            else "N/A"
        )
        kpis = [
            ReportKpiItem(label="Platforms Compared", value=str(len(all_plats))),
            ReportKpiItem(label="Top Platform (Reach)", value=top_plat),
            ReportKpiItem(
                label="Combined Revenue",
                value=f"${sum(plat_revenue.values()):,.2f}",
            ),
        ]
        title = "Platform Comparison Report"

    else:
        raise ValueError(f"Unsupported report type: {report_type}")

    return ReportPreviewResponse(
        report_type=rt,
        title=title,
        generated_at=now,
        date_range=date_range,
        platform=plat_label,
        summary_kpis=kpis,
        columns=columns,
        rows=rows,
    )


def export_report_csv(report: ReportPreviewResponse) -> io.BytesIO:
    text_buf = io.StringIO()
    writer = csv.DictWriter(text_buf, fieldnames=report.columns)
    writer.writeheader()
    for row in report.rows:
        writer.writerow({col: row.get(col, "") for col in report.columns})
    return io.BytesIO(text_buf.getvalue().encode("utf-8-sig"))


def export_report_excel(report: ReportPreviewResponse) -> io.BytesIO:
    wb = Workbook()
    ws = wb.active
    ws.title = report.title[:31]

    # Title & metadata
    ws.append([report.title])
    ws["A1"].font = Font(size=14, bold=True)
    ws.append([f"Generated: {report.generated_at.strftime('%Y-%m-%d %H:%M UTC')} | Range: {report.date_range} | Platform: {report.platform}"])
    ws.append([])

    # KPI summary block
    if report.summary_kpis:
        ws.append(["KPI", "Value"])
        for kpi in report.summary_kpis:
            ws.append([kpi.label, kpi.value])
        ws.append([])

    # Header row
    ws.append(report.columns)
    header_row_idx = ws.max_row
    header_fill = PatternFill(start_color="4F46E5", end_color="4F46E5", fill_type="solid")
    for col_idx in range(1, len(report.columns) + 1):
        cell = ws.cell(row=header_row_idx, column=col_idx)
        cell.font = Font(bold=True, color="FFFFFF")
        cell.fill = header_fill

    # Data rows
    for row in report.rows:
        ws.append([row.get(col, "") for col in report.columns])

    # Auto-fit column widths
    for col in ws.columns:
        max_len = max((len(str(c.value or "")) for c in col), default=12)
        ws.column_dimensions[col[0].column_letter].width = min(max_len + 4, 42)

    out = io.BytesIO()
    wb.save(out)
    out.seek(0)
    return out


def export_report_pdf(report: ReportPreviewResponse) -> io.BytesIO:
    buf = io.BytesIO()
    doc = SimpleDocTemplate(buf, pagesize=landscape(letter), title=report.title)
    styles = getSampleStyleSheet()
    elements = []

    title_style = ParagraphStyle(
        "ReportTitle",
        parent=styles["Heading1"],
        textColor=colors.HexColor("#1e293b"),
        spaceAfter=4,
    )
    elements.append(Paragraph(f"CreatorIQ — {report.title}", title_style))
    elements.append(
        Paragraph(
            f"Generated: {report.generated_at.strftime('%Y-%m-%d %H:%M UTC')} | "
            f"Date Range: {report.date_range.upper()} | Platform: {report.platform}",
            styles["Normal"],
        )
    )
    elements.append(Spacer(1, 14))

    # KPI Summary Grid
    if report.summary_kpis:
        kpi_data = [
            [k.label for k in report.summary_kpis],
            [k.value for k in report.summary_kpis],
        ]
        kpi_table = Table(kpi_data, hAlign="LEFT")
        kpi_table.setStyle(
            TableStyle(
                [
                    ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#eef2ff")),
                    ("TEXTCOLOR", (0, 0), (-1, 0), colors.HexColor("#4338ca")),
                    ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                    ("FONTSIZE", (0, 0), (-1, 0), 9),
                    ("FONTNAME", (0, 1), (-1, 1), "Helvetica-Bold"),
                    ("FONTSIZE", (0, 1), (-1, 1), 12),
                    ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#cbd5e1")),
                    ("PADDING", (0, 0), (-1, -1), 8),
                ]
            )
        )
        elements.append(kpi_table)
        elements.append(Spacer(1, 16))

    # Main Data Table
    if report.rows:
        table_data = [report.columns] + [
            [str(r.get(col, "")) for col in report.columns] for r in report.rows
        ]
        data_table = Table(table_data, repeatRows=1, hAlign="LEFT")
        data_table.setStyle(
            TableStyle(
                [
                    ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#4f46e5")),
                    ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                    ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                    ("FONTSIZE", (0, 0), (-1, -1), 9),
                    ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#f8fafc")]),
                    ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#e2e8f0")),
                    ("PADDING", (0, 0), (-1, -1), 6),
                ]
            )
        )
        elements.append(data_table)
    else:
        elements.append(Paragraph("No records found for the selected filters.", styles["Italic"]))

    doc.build(elements)
    buf.seek(0)
    return buf
