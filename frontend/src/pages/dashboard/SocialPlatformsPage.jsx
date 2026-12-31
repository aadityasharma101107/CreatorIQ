import { useEffect, useState, useCallback } from "react";
import { CheckCircle2, XCircle, Link2, Unlink, ExternalLink, Loader2 } from "lucide-react";
import { PLATFORM_LIST } from "../../config/platformsConfig";
import axiosClient from "../../lib/axiosClient"; // Update path to your existing axios/fetch client

export default function SocialPlatformsPage() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState({}); // { [platformId]: "connect" | "oauth" | "disconnect" }
  const [feedback, setFeedback] = useState(null); // { type: "success" | "error", message: string }
  
  // Manual Connect Modal State
  const [connectModal, setConnectModal] = useState({ open: false, platform: null });
  const [handleInput, setHandleInput] = useState("");
  const [displayNameInput, setDisplayNameInput] = useState("");

  const fetchAccounts = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await axiosClient.get("/accounts");
      setAccounts(Array.isArray(data) ? data : []);
    } catch (err) {
      setFeedback({
        type: "error",
        message: err?.response?.data?.detail || "Failed to load connected platforms.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts]);

  const getPlatformAccounts = (platformId) =>
    accounts.filter((acc) => acc.platform?.toLowerCase() === platformId.toLowerCase());

  const getActiveAccount = (platformId) => {
    const list = getPlatformAccounts(platformId);
    return list.find((acc) => acc.is_active) || list[0] || null;
  };

  // Manual Connect -> POST /api/v1/accounts/{platform}/connect
  const handleManualConnectSubmit = async (e) => {
    e.preventDefault();
    const platform = connectModal.platform;
    if (!platform || !handleInput.trim()) return;

    setActionLoading((prev) => ({ ...prev, [platform.id]: "connect" }));
    setFeedback(null);

    try {
      await axiosClient.post(`/accounts/${platform.id}/connect`, {
        handle: handleInput.trim(),
        display_name: displayNameInput.trim() || handleInput.trim(),
      });
      setFeedback({
        type: "success",
        message: `${platform.name} account connected successfully.`,
      });
      setConnectModal({ open: false, platform: null });
      setHandleInput("");
      setDisplayNameInput("");
      await fetchAccounts();
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err?.response?.data?.detail || `Failed to connect ${platform.name}.`,
      });
    } finally {
      setActionLoading((prev) => ({ ...prev, [platform.id]: null }));
    }
  };

  // OAuth Connect -> GET /api/v1/oauth/{platform}/authorize (YouTube ready)
  const handleOAuthConnect = async (platform) => {
    if (platform.id !== "youtube") {
      setFeedback({
        type: "error",
        message: `OAuth for ${platform.name} is not configured yet. Use "Connect" for manual setup.`,
      });
      return;
    }

    setActionLoading((prev) => ({ ...prev, [platform.id]: "oauth" }));
    setFeedback(null);

    try {
      const { data } = await axiosClient.get("/oauth/youtube/authorize");
      if (data?.authorization_url) {
        window.location.href = data.authorization_url;
      } else {
        throw new Error("Missing authorization URL from server.");
      }
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err?.response?.data?.detail || "Could not start YouTube OAuth flow.",
      });
      setActionLoading((prev) => ({ ...prev, [platform.id]: null }));
    }
  };

  // Disconnect -> DELETE /api/v1/accounts/{platform}?account_id=...
  const handleDisconnect = async (platform, account) => {
    if (!account) return;
    setActionLoading((prev) => ({ ...prev, [platform.id]: "disconnect" }));
    setFeedback(null);

    try {
      await axiosClient.delete(`/accounts/${platform.id}`, {
        params: { account_id: account.id },
      });
      setFeedback({
        type: "success",
        message: `${platform.name} account (${account.handle}) disconnected.`,
      });
      await fetchAccounts();
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err?.response?.data?.detail || `Failed to disconnect ${platform.name}.`,
      });
    } finally {
      setActionLoading((prev) => ({ ...prev, [platform.id]: null }));
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-900">Social Platforms</h1>
        <p className="mt-1 text-sm text-slate-500">
          Connect or manage your YouTube, Instagram, Facebook, LinkedIn, X, and TikTok accounts.
        </p>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-medium ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          <span>{feedback.message}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="ml-4 text-xs underline opacity-80 hover:opacity-100"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 6 Platform Cards Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-16 text-sm text-slate-500">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-indigo-600" />
          Loading connected platforms...
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {PLATFORM_LIST.map((platform) => {
            const activeAccount = getActiveAccount(platform.id);
            const isConnected = Boolean(activeAccount?.is_connected);
            const busyState = actionLoading[platform.id];

            return (
              <div
                key={platform.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-slate-300"
              >
                {/* Top: Icon, Name, Status */}
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-10 w-10 items-center justify-center rounded-xl border text-xs font-bold ${platform.badgeClass}`}
                      >
                        {platform.shortName}
                      </span>
                      <div>
                        <h2 className="text-base font-semibold text-slate-900">
                          {platform.name}
                        </h2>
                        <p className="text-xs text-slate-500">
                          {isConnected
                            ? activeAccount.display_name || activeAccount.handle
                            : "No account linked"}
                        </p>
                      </div>
                    </div>

                    {/* Status Badge */}
                    {isConnected ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Connected
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                        <XCircle className="h-3.5 w-3.5" />
                        Not Connected
                      </span>
                    )}
                  </div>

                  {isConnected && (
                    <div className="mt-4 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
                      <span className="font-medium text-slate-800">
                        {activeAccount.handle}
                      </span>
                      {activeAccount.last_synced_at && (
                        <span className="ml-2 text-slate-400">
                          • Synced{" "}
                          {new Date(activeAccount.last_synced_at).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Actions: Connect, Connect via OAuth, Disconnect */}
                <div className="mt-5 flex flex-col gap-2">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={Boolean(busyState)}
                      onClick={() => {
                        setConnectModal({ open: true, platform });
                        setHandleInput("");
                        setDisplayNameInput("");
                      }}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                    >
                      <Link2 className="h-3.5 w-3.5" />
                      Connect
                    </button>

                    <button
                      type="button"
                      disabled={Boolean(busyState)}
                      onClick={() => handleOAuthConnect(platform)}
                      className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-white transition disabled:opacity-50 ${
                        platform.id === "youtube"
                          ? "bg-red-600 hover:bg-red-700"
                          : "bg-indigo-600 hover:bg-indigo-700"
                      }`}
                    >
                      {busyState === "oauth" ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <ExternalLink className="h-3.5 w-3.5" />
                      )}
                      Connect via OAuth
                    </button>
                  </div>

                  {isConnected && (
                    <button
                      type="button"
                      disabled={Boolean(busyState)}
                      onClick={() => handleDisconnect(platform, activeAccount)}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
                    >
                      {busyState === "disconnect" ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Unlink className="h-3.5 w-3.5" />
                      )}
                      Disconnect
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Manual Connect Modal */}
      {connectModal.open && connectModal.platform && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">
              Connect {connectModal.platform.name}
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Enter your account handle and display name to link it manually.
            </p>

            <form onSubmit={handleManualConnectSubmit} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Handle
                </label>
                <input
                  type="text"
                  required
                  placeholder="@yourhandle"
                  value={handleInput}
                  onChange={(e) => setHandleInput(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Display Name (Optional)
                </label>
                <input
                  type="text"
                  placeholder="Creator Channel Name"
                  value={displayNameInput}
                  onChange={(e) => setDisplayNameInput(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setConnectModal({ open: false, platform: null })}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={Boolean(actionLoading[connectModal.platform.id])}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {actionLoading[connectModal.platform.id] === "connect" && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  )}
                  Connect Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
