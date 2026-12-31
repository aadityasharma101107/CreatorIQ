import {
  BarChart3,
  Users,
  DollarSign,
  TrendingUp,
  Layers,
  Eye,
  FileText,
  FileSpreadsheet,
  Loader2,
} from "lucide-react";

const REPORT_ICONS = {
  analytics: { icon: BarChart3, bg: "bg-indigo-50 text-indigo-600" },
  audience: { icon: Users, bg: "bg-sky-50 text-sky-600" },
  revenue: { icon: DollarSign, bg: "bg-emerald-50 text-emerald-600" },
  growth: { icon: TrendingUp, bg: "bg-amber-50 text-amber-600" },
  platform_comparison: { icon: Layers, bg: "bg-purple-50 text-purple-600" },
};

export default function ReportCard({
  report,
  onView,
  onDownload,
  downloadingKey,
  isViewing,
}) {
  const iconMeta = REPORT_ICONS[report.id] || REPORT_ICONS.analytics;
  const Icon = iconMeta.icon;

  const isDownloadingPdf = downloadingKey === `${report.id}:pdf`;
  const isDownloadingCsv = downloadingKey === `${report.id}:csv`;
  const isDownloadingXlsx = downloadingKey === `${report.id}:xlsx`;

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-slate-300">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconMeta.bg}`}
          >
            <Icon className="h-5 w-5" />
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
            {report.category}
          </span>
        </div>

        <h3 className="mt-4 text-base font-bold text-slate-900">
          {report.title}
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
          {report.description}
        </p>
      </div>

      {/* Actions */}
      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
        <button
          type="button"
          onClick={() => onView(report.id)}
          disabled={isViewing}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
        >
          {isViewing ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Eye className="h-3.5 w-3.5" />
          )}
          View
        </button>

        <button
          type="button"
          onClick={() => onDownload(report.id, "pdf")}
          disabled={isDownloadingPdf}
          title="Download PDF"
          className="inline-flex items-center justify-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-60"
        >
          {isDownloadingPdf ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <FileText className="h-3.5 w-3.5" />
          )}
          PDF
        </button>

        <button
          type="button"
          onClick={() => onDownload(report.id, "csv")}
          disabled={isDownloadingCsv}
          title="Download CSV"
          className="inline-flex items-center justify-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-60"
        >
          {isDownloadingCsv ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <FileSpreadsheet className="h-3.5 w-3.5" />
          )}
          CSV
        </button>

        <button
          type="button"
          onClick={() => onDownload(report.id, "xlsx")}
          disabled={isDownloadingXlsx}
          title="Download Excel (.xlsx)"
          className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-60"
        >
          {isDownloadingXlsx ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <FileSpreadsheet className="h-3.5 w-3.5" />
          )}
          XLSX
        </button>
      </div>
    </div>
  );
}
