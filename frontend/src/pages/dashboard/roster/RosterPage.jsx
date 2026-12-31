import { useCallback, useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2, Loader2, Users } from "lucide-react";
import { PLATFORM_LIST } from "../../../config/platformsConfig";
import {
  fetchRoster,
  addToRoster,
  updateRosterEntry,
  deleteRosterEntry,
} from "../../../features/roster/services/rosterApi";
import RosterFormModal from "../../../features/roster/components/RosterFormModal";

const STATUS_BADGE = {
  active: "bg-emerald-100 text-emerald-700",
  onboarding: "bg-amber-100 text-amber-700",
  inactive: "bg-slate-100 text-slate-600",
};

export default function RosterPage() {
  const [entries, setEntries] = useState([]);
  const [kpis, setKpis] = useState({
    total_creators: 0,
    active_creators: 0,
    combined_reach: 0,
    avg_engagement_rate: 0,
  });

  const [platformFilter, setPlatformFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);

  const loadRoster = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchRoster({
        platform: platformFilter,
        status: statusFilter,
        search,
      });
      setEntries(data.items || []);
      if (data.kpis) setKpis(data.kpis);
    } catch (err) {
      setError(err?.response?.data?.detail || "Failed to load roster.");
    } finally {
      setLoading(false);
    }
  }, [platformFilter, statusFilter, search]);

  useEffect(() => {
    loadRoster();
  }, [loadRoster]);

  const handleSave = async (payload) => {
    if (editingEntry) {
      await updateRosterEntry(editingEntry.id, payload);
    } else {
      await addToRoster(payload);
    }
    setEditingEntry(null);
    await loadRoster();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Remove this creator from your roster?")) return;
    await deleteRosterEntry(id);
    await loadRoster();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Creator Roster</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Manage signed creators, reach metrics, base rates, and agency
            commissions.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingEntry(null);
            setShowModal(true);
          }}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          Add Creator
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
            Total Creators
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {kpis.total_creators}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
            Active Talent
          </p>
          <p className="mt-1 text-2xl font-bold text-emerald-600">
            {kpis.active_creators}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
            Combined Reach
          </p>
          <p className="mt-1 text-2xl font-bold text-indigo-600">
            {Number(kpis.combined_reach || 0).toLocaleString()}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
            Avg Engagement
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {kpis.avg_engagement_rate}%
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, handle, or niche..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-3 pl-8 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <select
          value={platformFilter}
          onChange={(e) => setPlatformFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700"
        >
          <option value="all">All Platforms</option>
          {PLATFORM_LIST.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700"
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="onboarding">Onboarding</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      {/* Roster Table */}
      {loading ? (
        <div className="flex items-center justify-center py-20 text-sm text-slate-500">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-indigo-600" />
          Loading roster...
        </div>
      ) : entries.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white py-16 text-center">
          <Users className="h-8 w-8 text-slate-300" />
          <p className="mt-2 text-sm font-medium text-slate-600">
            No creators in your roster yet. Click &quot;Add Creator&quot; to get
            started.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">Creator</th>
                <th className="px-4 py-3">Platform</th>
                <th className="px-4 py-3">Niche</th>
                <th className="px-4 py-3">Followers</th>
                <th className="px-4 py-3">Eng. Rate</th>
                <th className="px-4 py-3">Base Rate</th>
                <th className="px-4 py-3">Comm.</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {entries.map((entry) => (
                <tr key={entry.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <p className="font-bold text-slate-900">
                      {entry.creator_name}
                    </p>
                    <p className="text-[11px] text-slate-500">{entry.handle}</p>
                  </td>
                  <td className="px-4 py-3 font-semibold uppercase text-slate-700">
                    {entry.primary_platform}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {entry.niche || "-"}
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-800">
                    {Number(entry.followers_count || 0).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-800">
                    {entry.avg_engagement_rate}%
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-800">
                    ${Number(entry.base_rate || 0).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {entry.commission_pct}%
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        STATUS_BADGE[entry.status] || STATUS_BADGE.active
                      }`}
                    >
                      {entry.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingEntry(entry);
                          setShowModal(true);
                        }}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                        title="Edit creator"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(entry.id)}
                        className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                        title="Remove creator"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <RosterFormModal
        isOpen={showModal}
        editingEntry={editingEntry}
        onClose={() => {
          setShowModal(false);
          setEditingEntry(null);
        }}
        onSubmit={handleSave}
      />
    </div>
  );
}
