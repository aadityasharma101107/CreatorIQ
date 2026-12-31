import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Check,
  Trash2,
  Reply,
  ExternalLink,
  AlertTriangle,
  Bell,
  FileText,
  TrendingUp,
  DollarSign,
  CalendarClock,
  MessageSquare,
  Send,
  Loader2,
} from "lucide-react";

const CATEGORY_META = {
  performance_alert: {
    label: "Performance Alert",
    icon: TrendingUp,
    badge: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  weekly_report: {
    label: "Weekly Report",
    icon: FileText,
    badge: "bg-sky-50 text-sky-700 border-sky-200",
  },
  engagement_alert: {
    label: "Engagement Alert",
    icon: Bell,
    badge: "bg-purple-50 text-purple-700 border-purple-200",
  },
  revenue_alert: {
    label: "Revenue Alert",
    icon: DollarSign,
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  exportable_report: {
    label: "Exportable Report",
    icon: FileText,
    badge: "bg-teal-50 text-teal-700 border-teal-200",
  },
  scheduled_report: {
    label: "Scheduled Report",
    icon: CalendarClock,
    badge: "bg-amber-50 text-amber-700 border-amber-200",
  },
  issue_report: {
    label: "Issue Report",
    icon: AlertTriangle,
    badge: "bg-rose-50 text-rose-700 border-rose-200",
  },
  direct_message: {
    label: "Direct Message",
    icon: MessageSquare,
    badge: "bg-slate-100 text-slate-700 border-slate-200",
  },
};

const SEVERITY_DOT = {
  info: "bg-sky-500",
  warning: "bg-amber-500",
  critical: "bg-rose-500",
};

export default function NotificationCard({
  item,
  isAdmin,
  onMarkRead,
  onDelete,
  onReply,
}) {
  const [showReplyBox, setShowReplyBox] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [replying, setReplying] = useState(false);

  const meta = CATEGORY_META[item.category] || CATEGORY_META.direct_message;
  const Icon = meta.icon;
  const dotClass = SEVERITY_DOT[item.severity] || SEVERITY_DOT.info;

  const handleReplySubmit = async (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    setReplying(true);
    try {
      await onReply(item.id, { message: replyText.trim() });
      setReplyText("");
      setShowReplyBox(false);
    } finally {
      setReplying(false);
    }
  };

  return (
    <div
      className={`rounded-2xl border p-4 transition ${
        item.is_read
          ? "border-slate-200 bg-white"
          : "border-indigo-200 bg-indigo-50/30 shadow-xs"
      }`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700">
            <Icon className="h-4 w-4" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`h-2 w-2 rounded-full ${dotClass}`}
                title={`Severity: ${item.severity}`}
              />
              <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
              <span
                className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${meta.badge}`}
              >
                {meta.label}
              </span>
              {item.issue_category && (
                <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-semibold text-rose-700 uppercase">
                  {item.issue_category.replace("_", " ")}
                </span>
              )}
              {!item.is_read && (
                <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                  NEW
                </span>
              )}
            </div>

            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              {item.message}
            </p>

            {/* Sender details + timestamp */}
            <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
              <span>
                From:{" "}
                <strong className="font-semibold text-slate-700">
                  {item.sender?.full_name || "System"}
                </strong>
                {item.sender?.role && (
                  <span className="ml-1 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600 uppercase">
                    {item.sender.role}
                  </span>
                )}
              </span>
              {item.sender?.email && (
                <span className="text-slate-400">({item.sender.email})</span>
              )}
              <span>·</span>
              <span>{new Date(item.created_at).toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
          {item.action_url && (
            <Link
              to={item.action_url}
              className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Open
            </Link>
          )}

          {!item.is_read && (
            <button
              type="button"
              onClick={() => onMarkRead(item.id)}
              className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
            >
              <Check className="h-3.5 w-3.5" />
              Mark Read
            </button>
          )}

          {isAdmin && item.sender?.id && (
            <button
              type="button"
              onClick={() => setShowReplyBox((prev) => !prev)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Reply className="h-3.5 w-3.5" />
              Reply
            </button>
          )}

          <button
            type="button"
            onClick={() => onDelete(item.id)}
            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
            title="Delete notification"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Inline Admin Reply Box */}
      {isAdmin && showReplyBox && (
        <form
          onSubmit={handleReplySubmit}
          className="mt-3 flex flex-col gap-2 border-t border-slate-200 pt-3 sm:flex-row"
        >
          <input
            type="text"
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder={`Write a reply to ${item.sender?.full_name || "sender"}...`}
            className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            required
          />
          <div className="flex gap-1.5">
            <button
              type="submit"
              disabled={replying}
              className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {replying ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              Send Reply
            </button>
            <button
              type="button"
              onClick={() => setShowReplyBox(false)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
