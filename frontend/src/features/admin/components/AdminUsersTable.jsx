import { Search, Eye } from "lucide-react";

const ROLE_BADGE = {
  creator: "bg-emerald-50 text-emerald-700 border-emerald-200",
  agency: "bg-purple-50 text-purple-700 border-purple-200",
  marketing_team: "bg-amber-50 text-amber-700 border-amber-200",
  admin: "bg-indigo-50 text-indigo-700 border-indigo-200",
};

const ROLE_TABS = [
  { value: "", label: "All Roles" },
  { value: "creator", label: "Creators" },
  { value: "agency", label: "Agencies" },
  { value: "marketing_team", label: "Marketing Teams" },
  { value: "admin", label: "Admins" },
];

export default function AdminUsersTable({
  users = [],
  search,
  onSearchChange,
  roleFilter,
  onRoleFilterChange,
  onSelectUser,
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-xs">
      {/* Header + Filters */}
      <div className="flex flex-col gap-3 border-b border-slate-200 p-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-900">
            Users & Connected Platforms Directory
          </h3>
          <p className="text-xs text-slate-500">
            Showing {users.length} user(s) with roles, handles, platform counts,
            and revenue activity
          </p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          {/* Search Input */}
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search name, email, or handle..."
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white py-1.5 pr-3 pl-9 text-xs focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 sm:w-64"
            />
          </div>

          {/* Role Filter Pills */}
          <div className="flex flex-wrap gap-1.5">
            {ROLE_TABS.map((tab) => (
              <button
                key={tab.value || "all"}
                type="button"
                onClick={() => onRoleFilterChange(tab.value)}
                className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition ${
                  roleFilter === tab.value
                    ? "bg-indigo-600 text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold tracking-wider text-slate-500 uppercase">
            <tr>
              <th className="px-5 py-3">User</th>
              <th className="px-5 py-3">Role</th>
              <th className="px-5 py-3">Connected Platforms</th>
              <th className="px-5 py-3">Handles</th>
              <th className="px-5 py-3">Revenue Logged</th>
              <th className="px-5 py-3 text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-5 py-10 text-center text-xs text-slate-400"
                >
                  No users found matching your filters.
                </td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-slate-900">{u.name}</p>
                    <p className="text-xs text-slate-500">{u.email}</p>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                        ROLE_BADGE[u.role] || ROLE_BADGE.creator
                      }`}
                    >
                      {u.role.replace("_", " ")}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5">
                    <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-slate-100 px-2 text-xs font-bold text-slate-800">
                      {u.connected_platforms_count}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    {u.social_accounts.length === 0 ? (
                      <span className="text-xs text-slate-400">None</span>
                    ) : (
                      <div className="flex flex-wrap gap-1">
                        {u.social_accounts.slice(0, 3).map((acc) => (
                          <span
                            key={acc.id}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                          >
                            <span className="font-bold uppercase text-indigo-600">
                              {acc.platform.slice(0, 2)}
                            </span>
                            {acc.handle}
                          </span>
                        ))}
                        {u.social_accounts.length > 3 && (
                          <span className="px-1.5 py-0.5 text-[11px] font-medium text-slate-500">
                            +{u.social_accounts.length - 3} more
                          </span>
                        )}
                      </div>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5">
                    <p className="text-xs font-semibold text-slate-900">
                      ${Number(u.total_revenue_amount || 0).toLocaleString()}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {u.revenue_entries_count} entries
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => onSelectUser(u)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
