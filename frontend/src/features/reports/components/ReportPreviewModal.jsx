import { X, FileText, FileSpreadsheet, Loader2 } from "lucide-react";

export default function ReportPreviewModal({
  report,
  onClose,
  onDownload,
  downloadingKey,
}) {
  if (!report) return null;

  const isDownloadingPdf = downloadingKey === `${report.report_type}:pdf`;
  const isDownloadingCsv = downloadingKey === `${report.report_type}:csv`;
  const isDownloadingXlsx = downloadingKey === `${report.report_type}:xlsx`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">{report.title}</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Platform:{" "}
              <span className="font-semibold text-slate-700">
                {report.platform}
              </span>{" "}
              · Range:{" "}
              <span className="font-semibold uppercase text-slate-700">
                {report.date_range}
              </span>{" "}
              · Generated{" "}
              {new Date(report.generated_at).toLocaleString()}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
            aria-label="Close preview"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          {/* KPI Strip */}
          {report.summary_kpis?.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {report.summary_kpis.map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3.5"
                >
                  <p className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                    {kpi.label}
                  </p>
                  <p className="mt-1 text-lg font-bold text-slate-900">
                    {kpi.value}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Data Table */}
          {report.rows?.length > 0 ? (
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  <tr>
                    {report.columns.map((col) => (
                      <th key={col} className="whitespace-nowrap px-4 py-3">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {report.rows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/70">
                      {report.columns.map((col) => (
                        <td
                          key={col}
                          className="whitespace-nowrap px-4 py-2.5 text-slate-700"
                        >
                          {row[col] ?? "-"}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-200 py-12 text-center text-sm text-slate-400">
              No records found for the selected platform and date range.
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-6 py-3.5">
          <button
            type="button"
            onClick={() => onDownload(report.report_type, "pdf")}
            disabled={isDownloadingPdf}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-60"
          >
            {isDownloadingPdf ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <FileText className="h-3.5 w-3.5" />
            )}
            Download PDF
          </button>

          <button
            type="button"
            onClick={() => onDownload(report.report_type, "csv")}
            disabled={isDownloadingCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-white px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 disabled:opacity-60"
          >
            {isDownloadingCsv ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <FileSpreadsheet className="h-3.5 w-3.5" />
            )}
            Download CSV
          </button>

          <button
            type="button"
            onClick={() => onDownload(report.report_type, "xlsx")}
            disabled={isDownloadingXlsx}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-60"
          >
            {isDownloadingXlsx ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <FileSpreadsheet className="h-3.5 w-3.5" />
            )}
            Download Excel
          </button>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
