import { X, CheckCircle2, XCircle, DollarSign, Users } from "lucide-react";

export default function AdminUserDetailModal({ user, onClose }) {
  if (!user) return null;

  const accounts = user.social_accounts || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
      <div className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">{user.name}</h2>
            <p className="text-xs text-slate-500">
              {user.email} ·{" "}
              <span className="font-semibold uppercase text-indigo-600">
                {user.role.replace("_", " ")}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          {/* Summary Strip */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <p className="text-[11px] font-semibold text-slate-500 uppercase">
                Connected Platforms
              </p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                {user.connected_platforms_count}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <p className="text-[11px] font-semibold text-slate-500 uppercase">
                Revenue Entries
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-xl font-bold text-slate-900">
                {user.revenue_entries_count}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <p className="text-[11px] font-semibold text-slate-500 uppercase">
                Total Revenue / Budget
              </p>
              <p className="mt-1 flex items-center gap-1 text-xl font-bold text-emerald-700">
                <DollarSign className="h-4 w-4" />
                {Number(user.total_revenue_amount || 0).toLocaleString()}
              </p>
            </div>
          </div>

          {/* Connected Social Accounts List */}
          <div>
            <h3 className="mb-2.5 text-xs font-bold tracking-wide text-slate-600 uppercase">
              Social Accounts & Handles ({accounts.length})
            </h3>
            {accounts.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center text-xs text-slate-400">
                This user has not connected any social accounts yet.
              </div>
            ) : (
              <div className="space-y-2.5">
                {accounts.map((acc) => (
                  <div
                    key={acc.id}
                    className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700 uppercase">
                          {acc.platform}
                        </span>
                        <span className="text-sm font-semibold text-slate-900">
                          {acc.handle}
                        </span>
                        {acc.is_connected ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                        ) : (
                          <XCircle className="h-4 w-4 text-slate-400" />
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {acc.display_name}
                        {acc.last_synced_at
                          ? ` · Synced ${new Date(
                              acc.last_synced_at
                            ).toLocaleDateString()}`
                          : ""}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                      <Users className="h-3.5 w-3.5 text-slate-400" />
                      {Number(acc.followers_count || 0).toLocaleString()} followers
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
