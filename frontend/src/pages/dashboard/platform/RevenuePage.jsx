import { useState, useEffect, useCallback } from "react";
import { useParams } from "react-router-dom";
import { Plus, Loader2 } from "lucide-react";
import { useAuth } from "../../../features/auth/hooks/useAuth";
import {
  fetchRevenueAnalytics,
  fetchRevenueEntries,
  deleteRevenueEntry,
} from "../../../features/revenue/services/revenueApi";
import RevenueKpiCards from "../../../features/revenue/components/RevenueKpiCards";
import RevenueCharts from "../../../features/revenue/components/RevenueCharts";
import FinancialInsightsCard from "../../../features/revenue/components/FinancialInsightsCard";
import RevenueEntriesTable from "../../../features/revenue/components/RevenueEntriesTable";
import RevenueEntryFormModal from "../../../features/revenue/components/RevenueEntryFormModal";

export default function RevenuePage() {
  const { platform } = useParams(); // undefined if used on a unified /dashboard/revenue route
  const { user } = useAuth();
  const role = (user?.role || "creator").toLowerCase();
  const isSponsorRole = role === "agency" || role === "marketing_team";

  const [days, setDays] = useState(30);
  const [sourceFilter, setSourceFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [analytics, setAnalytics] = useState(null);
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [analyticsRes, entriesRes] = await Promise.all([
        fetchRevenueAnalytics({ platform: platform || undefined, days }),
        fetchRevenueEntries({
          platform: platform || undefined,
          source: sourceFilter || undefined,
          status: statusFilter || undefined,
          days,
        }),
      ]);
      setAnalytics(analyticsRes);
      setEntries(entriesRes);
    } catch (err) {
      setError(
        err?.response?.data?.detail || "Failed to load revenue analytics."
      );
    } finally {
      setLoading(false);
    }
  }, [platform, days, sourceFilter, statusFilter]);
  useEffect(() => {
    const handleRevenueUpdated = () => loadData();
    window.addEventListener("revenue:updated", handleRevenueUpdated);
    return () => window.removeEventListener("revenue:updated", handleRevenueUpdated);
  }, [loadData]);

  
  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleDelete = async (entryId) => {
    try {
      await deleteRevenueEntry(entryId);
      await loadData();
    } catch (err) {
      setError(
        err?.response?.data?.detail || "Could not delete entry."
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            {platform
              ? `${platform.toUpperCase()} Revenue Analytics`
              : "Revenue Analytics"}
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            {isSponsorRole
              ? "Manage sponsorships, brand collaboration budgets, and campaign spend."
              : "Monitor ad revenue, sponsorships, affiliate earnings, collaborations, and subscriptions."}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Date Range Pills */}
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
            {[7, 30, 90].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDays(d)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  days === d
                    ? "bg-indigo-600 text-white"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                {d}d
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingEntry(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            {isSponsorRole ? "Issue Sponsorship" : "Log Revenue"}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      {loading && !analytics ? (
        <div className="flex items-center justify-center py-20 text-sm text-slate-500">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-indigo-600" />
          Loading revenue analytics...
        </div>
      ) : (
        <>
          <RevenueKpiCards kpis={analytics?.kpis} role={role} />

          <RevenueCharts
            trends={analytics?.trends || []}
            sourceBreakdown={analytics?.source_breakdown || []}
            platformBreakdown={analytics?.platform_breakdown || []}
          />

          <FinancialInsightsCard insights={analytics?.insights || []} />

          <RevenueEntriesTable
            entries={entries}
            sourceFilter={sourceFilter}
            onSourceFilterChange={setSourceFilter}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            onEdit={(entry) => {
              setEditingEntry(entry);
              setModalOpen(true);
            }}
            onDelete={handleDelete}
          />
        </>
      )}

      {/* Dynamic Create / Edit Modal */}
      <RevenueEntryFormModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingEntry(null);
        }}
        onSaved={loadData}
        defaultPlatform={platform || "youtube"}
        role={role}
        initialEntry={editingEntry}
      />
    </div>
  );
}
