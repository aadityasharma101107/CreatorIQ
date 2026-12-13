import { useState } from "react";
import Can from "../../auth/components/Can";

export default function TrackPerformance({
  account,
  platformConfig,
  rangeDays,
  onRangeChange,
  onConnect,
  onSync,
  onDisconnect,
  isActionLoading,
}) {
  const [handleInput, setHandleInput] = useState("");
  const [displayNameInput, setDisplayNameInput] = useState("");
  const [formError, setFormError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!handleInput.trim()) {
      setFormError(`Please enter your ${platformConfig.name} handle.`);
      return;
    }
    setFormError("");
    try {
      await onConnect(handleInput.trim(), displayNameInput.trim());
      setHandleInput("");
      setDisplayNameInput("");
    } catch (err) {
      setFormError(err.message || "Unable to connect account.");
    }
  };

  // Unconnected Empty-State Onboarding Card
  if (!account?.is_connected) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center shadow-xs">
        <div
          className={`mx-auto flex h-12 w-12 items-center justify-center rounded-xl border text-sm font-bold ${platformConfig.badgeClass}`}
        >
          {platformConfig.shortName}
        </div>
        <h2 className="mt-4 text-xl font-bold text-slate-900">
          Connect your {platformConfig.name} account
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
          Link your {platformConfig.name} profile to unlock{" "}
          {platformConfig.viewsLabel.toLowerCase()}, engagement trends, and
          top-performing content analytics.
        </p>

        <Can
          perform="accounts:connect"
          fallback={
            <p className="mt-4 text-xs font-medium text-amber-600">
              Your current role does not have permission to connect social
              accounts.
            </p>
          }
        >
          <form
            onSubmit={handleSubmit}
            className="mx-auto mt-6 flex max-w-lg flex-col gap-3 sm:flex-row"
          >
            <input
              type="text"
              value={handleInput}
              onChange={(e) => setHandleInput(e.target.value)}
              placeholder={platformConfig.handlePlaceholder}
              className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
            />
            <input
              type="text"
              value={displayNameInput}
              onChange={(e) => setDisplayNameInput(e.target.value)}
              placeholder="Display Name (optional)"
              className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
            />
            <button
              type="submit"
              disabled={isActionLoading}
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
            >
              {isActionLoading ? "Connecting..." : "Connect"}
            </button>
          </form>
        </Can>

        {formError && (
          <p className="mt-3 text-xs font-medium text-rose-600">{formError}</p>
        )}
      </div>
    );
  }

  // Connected Channel Control Bar
  return (
    <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:flex-row lg:items-center">
      <div className="flex items-center gap-3.5">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border text-sm font-bold ${platformConfig.badgeClass}`}
        >
          {platformConfig.shortName}
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-lg font-bold text-slate-900">
              {account.display_name}
            </h1>
            <span className="text-sm font-medium text-slate-500">
              {account.handle}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Connected
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            <span className="font-semibold text-slate-700">
              {Number(account.followers_count).toLocaleString()}
            </span>{" "}
            {platformConfig.audienceLabel}
            {account.last_synced_at && (
              <>
                {" · "}Last synced{" "}
                {new Date(account.last_synced_at).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </>
            )}
          </p>
        </div>
      </div>

      {/* Controls: Date Range + Sync + Disconnect */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
          {[7, 30, 90].map((days) => (
            <button
              key={days}
              type="button"
              onClick={() => onRangeChange(days)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                rangeDays === days
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {days}d
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onSync}
          disabled={isActionLoading}
          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
        >
          {isActionLoading ? "Syncing..." : "↻ Sync Now"}
        </button>

        <Can perform="accounts:disconnect">
          <button
            type="button"
            onClick={onDisconnect}
            disabled={isActionLoading}
            className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-60"
          >
            Disconnect
          </button>
        </Can>
      </div>
    </div>
  );
}