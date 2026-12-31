import { useState } from "react";
import { AlertTriangle, Send, Loader2, CheckCircle2 } from "lucide-react";
import { submitIssueReport } from "../../../features/notifications/services/notificationsApi";

const ISSUE_CATEGORIES = [
  { value: "technical", label: "Technical Issue / Bug" },
  { value: "analytics_sync", label: "Analytics or Platform Sync Issue" },
  { value: "revenue_billing", label: "Revenue / Sponsorship Issue" },
  { value: "access_auth", label: "Account / Access Permission Issue" },
  { value: "other", label: "Other" },
];

export default function ReportIssuePage() {
  const [issueCategory, setIssueCategory] = useState("technical");
  const [severity, setSeverity] = useState("warning");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccess("");
    setError("");

    try {
      const res = await submitIssueReport({
        issue_category: issueCategory,
        severity,
        title: title.trim(),
        message: message.trim(),
      });
      setSuccess(
        `Issue submitted successfully and delivered to ${res.delivered_to_admins} admin(s).`
      );
      setTitle("");
      setMessage("");
    } catch (err) {
      setError(
        err?.response?.data?.detail || "Failed to submit issue report."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-xl font-bold text-slate-900">
          <AlertTriangle className="h-5 w-5 text-rose-600" />
          Report an Issue to Admin
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Facing a technical bug, sync problem, or account issue? Send the
          details directly to the platform admin. They can review and reply
          straight to your Notifications inbox.
        </p>
      </div>

      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {success}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Issue Category
            </label>
            <select
              value={issueCategory}
              onChange={(e) => setIssueCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              {ISSUE_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Priority / Severity
            </label>
            <select
              value={severity}
              onChange={(e) => setSeverity(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="info">Low (Info)</option>
              <option value="warning">Medium (Warning)</option>
              <option value="critical">High (Critical)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            Subject / Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., YouTube metrics not updating after reconnect"
            required
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            Describe the Issue
          </label>
          <textarea
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Include what happened, which platform or page was affected, and any error messages you saw..."
            required
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60 sm:w-auto"
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
          Submit Issue to Admin
        </button>
      </form>
    </div>
  );
}
