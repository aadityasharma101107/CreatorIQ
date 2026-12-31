import axiosClient from "../../../lib/axiosClient";

// --- Inbox & Actions ---
export const fetchNotifications = async ({
  category = "all",
  unreadOnly = false,
} = {}) => {
  const params = {};
  if (category && category !== "all") params.category = category;
  if (unreadOnly) params.unread_only = true;

  const { data } = await axiosClient.get("/notifications", { params });
  return data;
};

export const markNotificationRead = async (notificationId) => {
  const { data } = await axiosClient.patch(
    `/notifications/${notificationId}/read`
  );
  return data;
};

export const markAllNotificationsRead = async () => {
  const { data } = await axiosClient.patch("/notifications/read-all");
  return data;
};

export const deleteNotification = async (notificationId) => {
  const { data } = await axiosClient.delete(`/notifications/${notificationId}`);
  return data;
};

// --- Send / Issue Report / Admin Reply ---
export const sendNotificationToRole = async (payload) => {
  const { data } = await axiosClient.post("/notifications/send", payload);
  return data;
};

export const submitIssueReport = async (payload) => {
  const { data } = await axiosClient.post(
    "/notifications/report-issue",
    payload
  );
  return data;
};

export const replyToNotification = async (notificationId, payload) => {
  const { data } = await axiosClient.post(
    `/notifications/${notificationId}/reply`,
    payload
  );
  return data;
};

// --- Custom Alert Rules ---
export const fetchAlertRules = async () => {
  const { data } = await axiosClient.get("/notifications/alerts");
  return data;
};

export const createAlertRule = async (payload) => {
  const { data } = await axiosClient.post("/notifications/alerts", payload);
  return data;
};

export const toggleAlertRule = async (ruleId) => {
  const { data } = await axiosClient.patch(
    `/notifications/alerts/${ruleId}/toggle`
  );
  return data;
};

export const deleteAlertRule = async (ruleId) => {
  const { data } = await axiosClient.delete(`/notifications/alerts/${ruleId}`);
  return data;
};

// --- Scheduled Reports ---
export const fetchReportSchedules = async () => {
  const { data } = await axiosClient.get("/notifications/schedules");
  return data;
};

export const createReportSchedule = async (payload) => {
  const { data } = await axiosClient.post("/notifications/schedules", payload);
  return data;
};

export const runScheduleNow = async (scheduleId) => {
  const { data } = await axiosClient.post(
    `/notifications/schedules/${scheduleId}/run-now`
  );
  return data;
};

export const deleteReportSchedule = async (scheduleId) => {
  const { data } = await axiosClient.delete(
    `/notifications/schedules/${scheduleId}`
  );
  return data;
};
