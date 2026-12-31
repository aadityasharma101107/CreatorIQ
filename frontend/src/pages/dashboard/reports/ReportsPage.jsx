import { useEffect, useState } from "react";
import { Loader2, Filter } from "lucide-react";
import { PLATFORM_LIST } from "../../../config/platformsConfig";
import {
  fetchReportsCatalog,
  fetchReportPreview,
  downloadReportFile,
} from "../../../features/reports/services/reportsApi";
import ReportCard from "../../../features/reports/components/ReportCard";
import ReportPreviewModal from "../../../features/reports/components/ReportPreviewModal";

const DATE_RANGES = [
  { value: "7d", label: "Last 7 Days" },
  { value: "30d", label: "Last 30 Days" },
  { value: "90d", label: "Last 90 Days" },
  { value: "all", label: "All Time" },
];

export default function ReportsPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [platform, setPlatform] = useState("all");
  const [range, setRange] = useState("30d");

  const [viewingId, setViewingId] = useState(null);
  const [previewData, setPreviewData] = useState(null);
  const [downloadingKey, setDownloadingKey] = useState(null);

  useEffect(() => {
    let active = true;
    async function loadCatalog() {
      setLoading(true);
      setError("");
      try {
        const data = await fetchReportsCatalog();
        if (active) setReports(data);
      } catch (err) {
        if (active) {
          setError(
            err?.response?.data?.detail || "Failed to load reports catalog."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadCatalog();
    return () => {
      active = false;
    };
  }, []);

  const handleViewReport = async (reportType) => {
    setViewingId(reportType);
    setError("");
    try {
      const data = await fetchReportPreview(reportType, { platform, range });
      setPreviewData(data);
    } catch (err) {
      setError(
        err?.response?.data?.detail || "Failed to generate report preview."
      );
    } finally {
      setViewingId(null);
    }
  };

  const handleDownloadReport = async (reportType, format) => {
    const key = `${reportType}:${format}`;
    setDownloadingKey(key);
    setError("");
    try {
      await downloadReportFile(reportType, format, { platform, range });
    } catch (err) {
      setError(
        err?.response?.data?.detail ||
          `Failed to export ${format.toUpperCase()} report.`
      );
    } finally {
      setDownloadingKey(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header + Filters */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Reports & Exports
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Preview and download analytics, audience, revenue, growth, and
            platform comparison reports in PDF, CSV, or Excel format.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <Filter className="h-3.5 w-3.5" />
            Filters:
          </div>

          <select
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-xs focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="all">All Platforms</option>
            {PLATFORM_LIST.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <select
            value={range}
            onChange={(e) => setRange(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-xs focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            {DATE_RANGES.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20 text-sm text-slate-500">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-indigo-600" />
          Loading available reports...
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {reports.map((report) => (
            <ReportCard
              key={report.id}
              report={report}
              onView={handleViewReport}
              onDownload={handleDownloadReport}
              downloadingKey={downloadingKey}
              isViewing={viewingId === report.id}
            />
          ))}
        </div>
      )}

      <ReportPreviewModal
        report={previewData}
        onClose={() => setPreviewData(null)}
        onDownload={handleDownloadReport}
        downloadingKey={downloadingKey}
      />
    </div>
  );
}
