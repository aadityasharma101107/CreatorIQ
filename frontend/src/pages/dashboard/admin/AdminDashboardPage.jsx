import { useState, useEffect, useCallback } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import { fetchAdminDashboard } from "../../../features/admin/services/adminApi";
import AdminKpiCards from "../../../features/admin/components/AdminKpiCards";
import AdminCharts from "../../../features/admin/components/AdminCharts";
import AdminUsersTable from "../../../features/admin/components/AdminUsersTable";
import AdminUserDetailModal from "../../../features/admin/components/AdminUserDetailModal";

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchAdminDashboard({ search, role: roleFilter });
      setData(res);
    } catch (err) {
      setError(
        err?.response?.data?.detail || "Failed to load admin dashboard data."
      );
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadDashboard();
    }, 250);
    return () => clearTimeout(timer);
  }, [loadDashboard]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Admin Dashboard</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            System-wide analytics for all creators, agencies, marketing teams,
            connected social accounts, and tracked revenue.
          </p>
        </div>

        <button
          type="button"
          onClick={loadDashboard}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      {loading && !data ? (
        <div className="flex items-center justify-center py-20 text-sm text-slate-500">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-indigo-600" />
          Loading admin analytics...
        </div>
      ) : (
        <>
          <AdminKpiCards kpis={data?.kpis} />

          <AdminCharts
            usersByRole={data?.users_by_role || []}
            accountsByPlatform={data?.accounts_by_platform || []}
          />

          <AdminUsersTable
            users={data?.users || []}
            search={search}
            onSearchChange={setSearch}
            roleFilter={roleFilter}
            onRoleFilterChange={setRoleFilter}
            onSelectUser={setSelectedUser}
          />
        </>
      )}

      <AdminUserDetailModal
        user={selectedUser}
        onClose={() => setSelectedUser(null)}
      />
    </div>
  );
}
