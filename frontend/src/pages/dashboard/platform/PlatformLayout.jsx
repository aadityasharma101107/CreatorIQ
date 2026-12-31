import { NavLink, Outlet, useParams, useSearchParams } from "react-router-dom";
import { getPlatformConfig } from "../../../config/platformsConfig";
import TrackPerformance from "../../../features/analytics/components/TrackPerformance";
import { usePlatformAnalytics } from "../../../features/analytics/hooks/usePlatformAnalytics";
import { useEffect, useState } from "react";
import { getYouTubeOAuthAuthorizeUrl } from "../../../features/analytics/services/analyticsApi";
import {
  getInstagramAuthUrl,
  syncInstagramAccount,
} from "../../../features/analytics/services/analyticsApi";


export default function PlatformLayout() {
  const { platform } = useParams();
  const platformConfig = getPlatformConfig(platform);
  const [searchParams, setSearchParams] = useSearchParams();

  const [isOAuthRedirecting, setIsOAuthRedirecting] = useState(false);
  const [oauthBanner, setOauthBanner] = useState(null);

  // State for "Connect Another Account" modal/form inside the filter layer
  const [showAddAccountModal, setShowAddAccountModal] = useState(false);
  const [newHandle, setNewHandle] = useState("");
  const [newDisplayName, setNewDisplayName] = useState("");
  const [newAccountId, setNewAccountId] = useState("");
  const [addAccountError, setAddAccountError] = useState("");
  const [igBusy, setIgBusy] = useState(false);

  const {
    analytics,
    audience,
    growth,
    accounts,
    selectedAccountId,
    rangeDays,
    setRangeDays,
    isLoading,
    isActionLoading,
    error,
    refetch,
    switchAccount,
    connect,
    sync,
    disconnect,
  } = usePlatformAnalytics(platformConfig.id, 30);

  useEffect(() => {
    const oauthStatus = searchParams.get("oauth");
    if (!oauthStatus) return;

    if (oauthStatus === "success") {
      setOauthBanner({
        type: "success",
        text: "YouTube connected via Google OAuth! Live channel & audience analytics refreshed.",
      });
      refetch?.();
    } else if (oauthStatus === "error") {
      const reason = searchParams.get("reason") || "oauth_failed";
      setOauthBanner({
        type: "error",
        text: `Google OAuth connection failed (${reason}). Check Google Cloud test users & redirect URI, then retry.`,
      });
    }

    searchParams.delete("oauth");
    searchParams.delete("platform");
    searchParams.delete("reason");
    setSearchParams(searchParams, { replace: true });
  }, [searchParams, setSearchParams, refetch]);

  const handleYouTubeOAuthConnect = async () => {
    setIsOAuthRedirecting(true);
    setOauthBanner(null);
    try {
      const data = await getYouTubeOAuthAuthorizeUrl();
      if (data?.authorization_url) {
        window.location.href = data.authorization_url;
      } else {
        setOauthBanner({
          type: "error",
          text: "Backend did not return a Google authorization_url.",
        });
        setIsOAuthRedirecting(false);
      }
    } catch (err) {
      setOauthBanner({
        type: "error",
        text: err?.response?.data?.detail || "Failed to initiate Google OAuth login.",
      });
      setIsOAuthRedirecting(false);
    }
  };

  const handleConnectAnotherSubmit = async (e) => {
    e.preventDefault();
    setAddAccountError("");
    if (!newHandle.trim()) {
      setAddAccountError("Please enter a handle or channel name.");
      return;
    }
    try {
      await connect(newHandle.trim(), newDisplayName.trim(), newAccountId.trim());
      setNewHandle("");
      setNewDisplayName("");
      setNewAccountId("");
      setShowAddAccountModal(false);
    } catch (err) {
      setAddAccountError(err?.message || "Failed to connect additional account.");
    }
  };

  // const tabs = [
  //   { label: "Content Analytics", path: "content-analytics" },
  //   { label: "Growth Analysis", path: "overview" },
  //   { label: "Audience", path: "audience" },
  //   { label: "Revenue", path: "revenue" },
  // ];
  useEffect(() => {
    if (platform === "instagram" && searchParams.get("connected") === "true") {
      if (typeof refetch === "function") {
        refetch();
      }
      searchParams.delete("connected");
      setSearchParams(searchParams, { replace: true });
    }
  }, [platform, searchParams, setSearchParams, refetch]);

  const handleInstagramConnect = async () => {
    setIgBusy(true);
    try {
      const { auth_url } = await getInstagramAuthUrl();
      window.location.href = auth_url;
    } catch (err) {
      console.error("Failed to start Instagram OAuth:", err);
      alert(
        err?.response?.data?.detail ||
          "Could not start Instagram connection. Check backend logs."
      );
      setIgBusy(false);
    }
  };

  const handleInstagramSync = async () => {
    setIgBusy(true);
    try {
      const result = await syncInstagramAccount();
      alert(`Synced Instagram! Fetched ${result.media_count_fetched} post(s).`);
      if (typeof refetch === "function") {
        refetch();
      }
    } catch (err) {
      console.error("Instagram sync failed:", err);
      alert(err?.response?.data?.detail || "Failed to sync Instagram data.");
    } finally {
      setIgBusy(false);
    }
  };



  return (
    <div className="space-y-6">
      {/* Persistent Channel Header: Connect / Range Switcher / Sync / Disconnect */}
      <TrackPerformance
        account={analytics?.account}
        platformConfig={platformConfig}
        rangeDays={rangeDays}
        onRangeChange={setRangeDays}
        onConnect={connect}
        onSync={sync}
        onDisconnect={disconnect}
        isActionLoading={isActionLoading}
      />

      {/* Filter Layer: Shown after account & analytics are loaded; lets user choose which account's analytics to view + connect another account */}
      {!isLoading && analytics?.account?.is_connected && accounts.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 mr-1">
              {platformConfig.name} Accounts:
            </span>

            {accounts.map((acc) => {
              const isSelected = acc.id === selectedAccountId;
              return (
                <button
                  key={acc.id}
                  type="button"
                  disabled={isActionLoading || isLoading}
                  onClick={() => switchAccount(acc.id)}
                  className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    isSelected
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  } disabled:cursor-not-allowed disabled:opacity-60`}
                >
                  <span>{acc.display_name || acc.handle}</span>
                  {acc.handle && (
                    <span
                      className={`text-xs ${
                        isSelected ? "text-indigo-100" : "text-slate-500"
                      }`}
                    >
                      {acc.handle}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setAddAccountError("");
                setShowAddAccountModal((prev) => !prev);
              }}
              disabled={isActionLoading || isOAuthRedirecting}
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              + Connect Another Account
            </button>

            {platformConfig.id === "youtube" && (
              <button
                type="button"
                onClick={handleYouTubeOAuthConnect}
                disabled={isOAuthRedirecting || isActionLoading}
                className="rounded-lg bg-rose-600 px-3.5 py-1.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isOAuthRedirecting
                  ? "Redirecting..."
                  : "Connect Another via Google OAuth"}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Inline / Modal Form to Connect Another Account on Any Platform */}
      {showAddAccountModal && (
        <form
          onSubmit={handleConnectAnotherSubmit}
          className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-800">
              Connect Another {platformConfig.name} Account
            </h3>
            <button
              type="button"
              onClick={() => setShowAddAccountModal(false)}
              className="text-xs font-medium text-slate-500 hover:text-slate-800"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              type="text"
              placeholder="Handle (e.g. @second_channel)"
              value={newHandle}
              onChange={(e) => setNewHandle(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
            />
            <input
              type="text"
              placeholder="Display Name (optional)"
              value={newDisplayName}
              onChange={(e) => setNewDisplayName(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
            />
            <input
              type="text"
              placeholder="Channel / Account ID (optional)"
              value={newAccountId}
              onChange={(e) => setNewAccountId(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          {addAccountError && (
            <p className="text-xs font-medium text-rose-600">{addAccountError}</p>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="submit"
              disabled={isActionLoading}
              className="rounded-lg bg-indigo-600 px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
            >
              {isActionLoading ? "Connecting..." : "Save & Switch to Account"}
            </button>
          </div>
        </form>
      )}

      {/* YouTube Google OAuth 2.0 Action Bar when no account is connected yet */}
      {platformConfig.id === "youtube" && !analytics?.account?.is_connected && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
          <div className="text-sm text-slate-600">
            Want private <span className="font-semibold text-slate-800">YouTube Analytics</span> (real audience age/gender/country & daily watch metrics)?
          </div>
          <button
            type="button"
            onClick={handleYouTubeOAuthConnect}
            disabled={isOAuthRedirecting || isActionLoading}
            className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isOAuthRedirecting
              ? "Redirecting to Google..."
              : "Connect with Google OAuth"}
          </button>
        </div>
      )}

      {oauthBanner && (
        <div
          className={`rounded-xl border p-4 text-sm ${
            oauthBanner.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          {oauthBanner.text}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}
      {platform === "instagram" && (
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={igBusy}
            onClick={handleInstagramConnect}
            className="rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60"
          >
            {igBusy ? "Redirecting..." : "Connect Instagram"}
          </button>

          <button
            type="button"
            disabled={igBusy}
            onClick={handleInstagramSync}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            Sync Now
          </button>
        </div>
      )}


      {/* Sub-navigation Tabs when account is connected */}
      {analytics?.account?.is_connected && (
        <>
          

          <Outlet
            context={{
              analytics,
              audience,
              growth,
              accounts,
              selectedAccountId,
              switchAccount,
              platformConfig,
              rangeDays,
              isLoading,
              error,
              refetch,
            }}
          />
        </>
      )}

      {isLoading && !analytics && (
        <div className="py-12 text-center text-sm text-slate-500">
          Loading {platformConfig.name} metrics...
        </div>
      )}
    </div>
  );
}