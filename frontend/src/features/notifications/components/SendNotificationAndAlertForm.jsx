import { useState } from "react";
import { Send, BellPlus, CalendarClock, Loader2 } from "lucide-react";
import { PLATFORM_LIST } from "../../../config/platformsConfig";

const ALERT_TYPES = [
  { value: "performance_alert", label: "Performance Alert" },
  { value: "weekly_report", label: "Weekly Analytics Report" },
  { value: "engagement_alert", label: "Engagement Notification" },
  { value: "revenue_alert", label: "Revenue Alert" },
  { value: "exportable_report", label: "Exportable Report" },
  { value: "scheduled_report", label: "Scheduled Reporting" },
];

export default function SendNotificationAndAlertForm({
  onSendNotification,
  onCreateAlertRule,
  onCreateSchedule,
}) {
  const [tab, setTab] = useState("send"); // send | alert | schedule
  const [submitting, setSubmitting] = useState(false);

  // Send notification state
  const [targetRole, setTargetRole] = useState("agency");
  const [category, setCategory] = useState("direct_message");
  const [severity, setSeverity] = useState("info");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");

  // Custom alert state
  const [alertType, setAlertType] = useState("performance_alert");
  const [alertPlatform, setAlertPlatform] = useState("all");
  const [metricName, setMetricName] = useState("views");
  const [condition, setCondition] = useState("above");
  const [thresholdValue, setThresholdValue] = useState("10000");

  // Schedule report state
  const [reportType, setReportType] = useState("analytics");
  const [exportFormat, setExportFormat] = useState("pdf");
  const [schedulePlatform, setSchedulePlatform] = useState("all");
  const [frequency, setFrequency] = useState("weekly");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (tab === "send") {
        await onSendNotification({
          target_role: targetRole,
          category,
          severity,
          title: title.trim(),
          message: message.trim(),
        });
        setTitle("");
        setMessage("");
      } else if (tab === "alert") {
        await onCreateAlertRule({
          alert_type: alertType,
          platform: alertPlatform,
          metric_name: metricName,
          condition,
          threshold_value: Number(thresholdValue) || 0,
        });
      } else {
        await onCreateSchedule({
          report_type: reportType,
          export_format: exportFormat,
          platform: schedulePlatform,
          frequency,
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <h2 className="text-base font-bold text-slate-900">
        Create Notification, Alert, or Schedule
      </h2>
      <p className="mt-0.5 text-xs text-slate-500">
        Notify other roles, set custom alert thresholds, or schedule recurring
        analytics reports.
      </p>

      {/* Mode Tabs */}
      <div className="mt-4 grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1">
        <button
          type="button"
          onClick={() => setTab("send")}
          className={`flex items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold transition ${
            tab === "send"
              ? "bg-white text-indigo-700 shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <Send className="h-3 w-3" />
          Send
        </button>
        <button
          type="button"
          onClick={() => setTab("alert")}
          className={`flex items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold transition ${
            tab === "alert"
              ? "bg-white text-indigo-700 shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <BellPlus className="h-3 w-3" />
          Alert
        </button>
        <button
          type="button"
          onClick={() => setTab("schedule")}
          className={`flex items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold transition ${
            tab === "schedule"
              ? "bg-white text-indigo-700 shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <CalendarClock className="h-3 w-3" />
          Schedule
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-3">
        {tab === "send" && (
          <>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                  Target Role
                </label>
                <select
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="creator">Creator</option>
                  <option value="agency">Agency</option>
                  <option value="marketing_team">Marketing Team</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                  Severity
                </label>
                <select
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="info">Info</option>
                  <option value="warning">Warning</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
              >
                <option value="direct_message">Direct Message</option>
                {ALERT_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Q4 Campaign Performance Update"
                required
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                Message
              </label>
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your notification message..."
                required
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </>
        )}

        {tab === "alert" && (
          <>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                Alert Type
              </label>
              <select
                value={alertType}
                onChange={(e) => setAlertType(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
              >
                {ALERT_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                  Platform
                </label>
                <select
                  value={alertPlatform}
                  onChange={(e) => setAlertPlatform(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="all">All Platforms</option>
                  {PLATFORM_LIST.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                  Metric
                </label>
                <select
                  value={metricName}
                  onChange={(e) => setMetricName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="views">Views</option>
                  <option value="followers">Followers</option>
                  <option value="engagement_rate">Engagement Rate (%)</option>
                  <option value="revenue_amount">Revenue ($)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                  Condition
                </label>
                <select
                  value={condition}
                  onChange={(e) => setCondition(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="above">Above</option>
                  <option value="below">Below</option>
                  <option value="equals">Equals</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                  Threshold
                </label>
                <input
                  type="number"
                  step="any"
                  value={thresholdValue}
                  onChange={(e) => setThresholdValue(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>
          </>
        )}

        {tab === "schedule" && (
          <>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                Report Type
              </label>
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
              >
                <option value="analytics">Analytics Report</option>
                <option value="audience">Audience Report</option>
                <option value="revenue">Revenue Report</option>
                <option value="growth">Growth Report</option>
                <option value="platform_comparison">
                  Platform Comparison Report
                </option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                  Frequency
                </label>
                <select
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                  Format
                </label>
                <select
                  value={exportFormat}
                  onChange={(e) => setExportFormat(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="pdf">PDF</option>
                  <option value="csv">CSV</option>
                  <option value="xlsx">Excel (.xlsx)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                Platform Scope
              </label>
              <select
                value={schedulePlatform}
                onChange={(e) => setSchedulePlatform(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
              >
                <option value="all">All Platforms</option>
                {PLATFORM_LIST.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
        >
          {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          {tab === "send"
            ? "Send Notification"
            : tab === "alert"
            ? "Save Custom Alert"
            : "Create Report Schedule"}
        </button>
      </form>
    </div>
  );
}
