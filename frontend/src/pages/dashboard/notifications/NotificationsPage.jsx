import { useCallback, useEffect, useState } from "react";
import {
  CheckCheck,
  Loader2,
  Play,
  Trash2,
  BellOff,
} from "lucide-react";
import { useAuth } from "../../../features/auth/hooks/useAuth";
import {
  fetchNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
  sendNotificationToRole,
  replyToNotification,
  fetchAlertRules,
  createAlertRule,
  toggleAlertRule,
  deleteAlertRule,
  fetchReportSchedules,
  createReportSchedule,
  runScheduleNow,
  deleteReportSchedule,
} from "../../../features/notifications/services/notificationsApi";
import NotificationCard from "../../../features/notifications/components/NotificationCard";
import SendNotificationAndAlertForm from "../../../features/notifications/components/SendNotificationAndAlertForm";

const CATEGORY_FILTERS = [
  { value: "all", label: "All" },
  { value: "issue_report", label: "Issues" },
  { value: "performance_alert", label: "Performance" },
  { value: "weekly_report", label: "Weekly Reports" },
  { value: "engagement_alert", label: "Engagement" },
  { value: "revenue_alert", label: "Revenue" },
  { value: "scheduled_report", label: "Scheduled" },
  { value: "direct_message", label: "Messages" },
];

export default function NotificationsPage() {
  const { user } = useAuth();
  const isAdmin = String(user?.role || "").trim().toLowerCase() === "admin";

  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [category, setCategory] = useState("all");
  const [alertRules, setAlertRules] = useState([]);
  const [schedules, setSchedules] = useState([]);

  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const inbox = await fetchNotifications({ category });
      setItems(inbox.items || []);
      setUnreadCount(inbox.unread_count || 0);

      if (!isAdmin) {
        const [rules, scheds] = await Promise.all([
          fetchAlertRules(),
          fetchReportSchedules(),
        ]);
        setAlertRules(rules || []);
        setSchedules(scheds || []);
      }
    } catch (err) {
      setFeedback({
        type: "error",
        text: err?.response?.data?.detail || "Failed to load notifications.",
      });
    } finally {
      setLoading(false);
    }
  }, [category, isAdmin]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const showSuccess = (text) => setFeedback({ type: "success", text });
  const showError = (err, fallback) =>
    setFeedback({
      type: "error",
      text: err?.response?.data?.detail || fallback,
    });

  const handleMarkRead = async (id) => {
    try {
      await markNotificationRead(id);
      await loadData();
    } catch (err) {
      showError(err, "Failed to mark notification as read.");
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsRead();
      showSuccess("All notifications marked as read.");
      await loadData();
    } catch (err) {
      showError(err, "Failed to mark all as read.");
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteNotification(id);
      showSuccess("Notification deleted.");
      await loadData();
    } catch (err) {
      showError(err, "Failed to delete notification.");
    }
  };

  const handleReply = async (id, payload) => {
    try {
      await replyToNotification(id, payload);
      showSuccess("Reply sent to the sender.");
      await loadData();
    } catch (err) {
      showError(err, "Failed to send reply.");
    }
  };

  const handleSendNotification = async (payload) => {
    try {
      const res = await sendNotificationToRole(payload);
      showSuccess(`Notification delivered to ${res.sent_count} user(s).`);
    } catch (err) {
      showError(err, "Failed to send notification.");
    }
  };

  const handleCreateAlertRule = async (payload) => {
    try {
      await createAlertRule(payload);
      showSuccess("Custom alert rule saved.");
      await loadData();
    } catch (err) {
      showError(err, "Failed to save alert rule.");
    }
  };

  const handleToggleRule = async (ruleId) => {
    try {
      await toggleAlertRule(ruleId);
      await loadData();
    } catch (err) {
      showError(err, "Failed to toggle alert rule.");
    }
  };

  const handleDeleteRule = async (ruleId) => {
    try {
      await deleteAlertRule(ruleId);
      await loadData();
    } catch (err) {
      showError(err, "Failed to delete alert rule.");
    }
  };

  const handleCreateSchedule = async (payload) => {
    try {
      await createReportSchedule(payload);
      showSuccess("Report schedule created.");
      await loadData();
    } catch (err) {
      showError(err, "Failed to create schedule.");
    }
  };

  const handleRunScheduleNow = async (scheduleId) => {
    try {
      await runScheduleNow(scheduleId);
      showSuccess("Scheduled report notification generated!");
      await loadData();
    } catch (err) {
      showError(err, "Failed to trigger schedule.");
    }
  };

  const handleDeleteSchedule = async (scheduleId) => {
    try {
      await deleteReportSchedule(scheduleId);
      await loadData();
    } catch (err) {
      showError(err, "Failed to delete schedule.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            {isAdmin ? "System Alerts & Reported Issues" : "Notifications & Alerts"}
            {unreadCount > 0 && (
              <span className="ml-2.5 rounded-full bg-indigo-600 px-2.5 py-0.5 text-xs font-bold text-white">
                {unreadCount} unread
              </span>
            )}
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            {isAdmin
              ? "Review and reply directly to issues and alerts submitted by creators, agencies, and marketing teams."
              : "Manage alerts, weekly reports, role messages, custom alert rules, and scheduled reporting."}
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={handleMarkAllRead}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <CheckCheck className="h-4 w-4 text-emerald-600" />
            Mark All Read
          </button>
        )}
      </div>

      {feedback.text && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm font-medium ${
            feedback.type === "error"
              ? "border-rose-200 bg-rose-50 text-rose-700"
              : "border-emerald-200 bg-emerald-50 text-emerald-700"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-1.5">
        {CATEGORY_FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => setCategory(f.value)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              category === f.value
                ? "bg-indigo-600 text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div
        className={`grid grid-cols-1 gap-6 ${
          isAdmin ? "" : "xl:grid-cols-3"
        }`}
      >
        {/* Left: Inbox Cards */}
        <div className={`${isAdmin ? "" : "xl:col-span-2"} space-y-3`}>
          {loading ? (
            <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-16 text-sm text-slate-500">
              <Loader2 className="mr-2 h-5 w-5 animate-spin text-indigo-600" />
              Loading notifications...
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white py-16 text-center">
              <BellOff className="h-8 w-8 text-slate-300" />
              <p className="mt-2 text-sm font-medium text-slate-600">
                No notifications in this view.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <NotificationCard
                key={item.id}
                item={item}
                isAdmin={isAdmin}
                onMarkRead={handleMarkRead}
                onDelete={handleDelete}
                onReply={handleReply}
              />
            ))
          )}
        </div>

        {/* Right: Non-Admin Form + Active Rules & Schedules */}
        {!isAdmin && (
          <div className="space-y-5">
            <SendNotificationAndAlertForm
              onSendNotification={handleSendNotification}
              onCreateAlertRule={handleCreateAlertRule}
              onCreateSchedule={handleCreateSchedule}
            />

            {/* Active Alert Rules */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <h3 className="text-sm font-bold text-slate-900">
                Active Alert Rules ({alertRules.length})
              </h3>
              {alertRules.length === 0 ? (
                <p className="mt-2 text-xs text-slate-400">
                  No custom alert rules yet.
                </p>
              ) : (
                <div className="mt-3 space-y-2">
                  {alertRules.map((rule) => (
                    <div
                      key={rule.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-slate-800">
                          {rule.metric_name} {rule.condition}{" "}
                          {rule.threshold_value}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {rule.alert_type.replace("_", " ")} ·{" "}
                          {rule.platform.toUpperCase()}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleToggleRule(rule.id)}
                          className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                            rule.is_active
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-slate-200 text-slate-600"
                          }`}
                        >
                          {rule.is_active ? "ON" : "OFF"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteRule(rule.id)}
                          className="p-1 text-slate-400 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Active Report Schedules */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <h3 className="text-sm font-bold text-slate-900">
                Scheduled Reports ({schedules.length})
              </h3>
              {schedules.length === 0 ? (
                <p className="mt-2 text-xs text-slate-400">
                  No scheduled reports configured yet.
                </p>
              ) : (
                <div className="mt-3 space-y-2">
                  {schedules.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-slate-800 capitalize">
                          {s.report_type.replace("_", " ")} ({s.frequency})
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {s.platform.toUpperCase()} ·{" "}
                          {s.export_format.toUpperCase()}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleRunScheduleNow(s.id)}
                          title="Run now and send notification"
                          className="inline-flex items-center gap-1 rounded-md bg-indigo-100 px-2 py-1 text-[10px] font-bold text-indigo-700 hover:bg-indigo-200"
                        >
                          <Play className="h-2.5 w-2.5" />
                          Run
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSchedule(s.id)}
                          className="p-1 text-slate-400 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
