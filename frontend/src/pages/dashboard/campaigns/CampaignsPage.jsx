import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Users,
  Pencil,
  Trash2,
  Loader2,
  Megaphone,
} from "lucide-react";
import { PLATFORM_LIST } from "../../../config/platformsConfig";
import {
  fetchCampaigns,
  createCampaign,
  updateCampaign,
  deleteCampaign,
  addCreatorToCampaign,
  updateCampaignCreator,
  removeCreatorFromCampaign,
} from "../../../features/campaigns/services/campaignsApi";
import CampaignFormModal from "../../../features/campaigns/components/CampaignFormModal";
import CampaignCreatorsModal from "../../../features/campaigns/components/CampaignCreatorsModal";

const STATUS_BADGE = {
  draft: "bg-slate-100 text-slate-700",
  active: "bg-emerald-100 text-emerald-700",
  paused: "bg-amber-100 text-amber-700",
  completed: "bg-indigo-100 text-indigo-700",
};

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState([]);
  const [kpis, setKpis] = useState({
    active_count: 0,
    total_campaigns: 0,
    total_budget: 0,
    total_spent: 0,
    remaining_budget: 0,
  });

  const [statusFilter, setStatusFilter] = useState("all");
  const [platformFilter, setPlatformFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showFormModal, setShowFormModal] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState(null);
  const [activeCampaignId, setActiveCampaignId] = useState(null);

  const loadCampaigns = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchCampaigns({
        status: statusFilter,
        platform: platformFilter,
      });
      setCampaigns(data.items || []);
      if (data.kpis) setKpis(data.kpis);
    } catch (err) {
      setError(err?.response?.data?.detail || "Failed to load campaigns.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, platformFilter]);

  useEffect(() => {
    loadCampaigns();
  }, [loadCampaigns]);

  const handleSaveCampaign = async (payload) => {
    if (editingCampaign) {
      await updateCampaign(editingCampaign.id, payload);
    } else {
      await createCampaign(payload);
    }
    setEditingCampaign(null);
    await loadCampaigns();
  };

  const handleDeleteCampaign = async (id) => {
    if (!window.confirm("Delete this campaign and all assigned creators?")) return;
    await deleteCampaign(id);
    await loadCampaigns();
  };

  const handleAddCreator = async (campaignId, payload) => {
    await addCreatorToCampaign(campaignId, payload);
    await loadCampaigns();
  };

  const handleUpdateCreator = async (campaignId, assignmentId, payload) => {
    await updateCampaignCreator(campaignId, assignmentId, payload);
    await loadCampaigns();
  };

  const handleRemoveCreator = async (campaignId, assignmentId) => {
    await removeCreatorFromCampaign(campaignId, assignmentId);
    await loadCampaigns();
  };

  const activeCampaign =
    campaigns.find((c) => c.id === activeCampaignId) || null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Campaigns</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Plan brand campaigns, monitor budget vs. spend, and manage creator
            deliverables.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingCampaign(null);
            setShowFormModal(true);
          }}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          New Campaign
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
            Active Campaigns
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {kpis.active_count}
            <span className="ml-1.5 text-xs font-medium text-slate-400">
              / {kpis.total_campaigns}
            </span>
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
            Total Budget
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            ${Number(kpis.total_budget).toLocaleString()}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
            Total Spent
          </p>
          <p className="mt-1 text-2xl font-bold text-indigo-600">
            ${Number(kpis.total_spent).toLocaleString()}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
            Remaining Budget
          </p>
          <p className="mt-1 text-2xl font-bold text-emerald-600">
            ${Number(kpis.remaining_budget).toLocaleString()}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700"
        >
          <option value="all">All Statuses</option>
          <option value="draft">Draft</option>
          <option value="active">Active</option>
          <option value="paused">Paused</option>
          <option value="completed">Completed</option>
        </select>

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
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      {/* Campaign Cards */}
      {loading ? (
        <div className="flex items-center justify-center py-20 text-sm text-slate-500">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-indigo-600" />
          Loading campaigns...
        </div>
      ) : campaigns.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white py-16 text-center">
          <Megaphone className="h-8 w-8 text-slate-300" />
          <p className="mt-2 text-sm font-medium text-slate-600">
            No campaigns found. Click &quot;New Campaign&quot; to get started.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {campaigns.map((c) => {
            const pct =
              c.budget > 0
                ? Math.min(Math.round((c.spent / c.budget) * 100), 100)
                : 0;
            return (
              <div
                key={c.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        {c.title}
                      </h3>
                      <p className="text-xs font-medium text-slate-500">
                        {c.brand_name} · {c.objective.replace("_", " ")} ·{" "}
                        {c.platform.toUpperCase()}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                        STATUS_BADGE[c.status] || STATUS_BADGE.draft
                      }`}
                    >
                      {c.status}
                    </span>
                  </div>

                  {/* Budget Progress Bar */}
                  <div className="mt-4">
                    <div className="flex justify-between text-xs font-medium text-slate-600">
                      <span>
                        Spent: ${Number(c.spent || 0).toLocaleString()}
                      </span>
                      <span>
                        Budget: ${Number(c.budget || 0).toLocaleString()} ({pct}
                        %)
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-indigo-600 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {(c.start_date || c.end_date) && (
                    <p className="mt-3 text-xs text-slate-500">
                      Schedule: {c.start_date || "TBD"} → {c.end_date || "TBD"}
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => setActiveCampaignId(c.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                  >
                    <Users className="h-3.5 w-3.5" />
                    Creators ({c.creators?.length || 0})
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCampaign(c);
                        setShowFormModal(true);
                      }}
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
                      title="Edit campaign"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCampaign(c.id)}
                      className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                      title="Delete campaign"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <CampaignFormModal
        isOpen={showFormModal}
        editingCampaign={editingCampaign}
        onClose={() => {
          setShowFormModal(false);
          setEditingCampaign(null);
        }}
        onSubmit={handleSaveCampaign}
      />

      <CampaignCreatorsModal
        campaign={activeCampaign}
        onClose={() => setActiveCampaignId(null)}
        onAddCreator={handleAddCreator}
        onUpdateCreatorStatus={handleUpdateCreator}
        onRemoveCreator={handleRemoveCreator}
      />
    </div>
  );
}
