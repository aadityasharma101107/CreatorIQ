import { useState } from "react";
import { X, Plus, Trash2, Loader2 } from "lucide-react";
import { PLATFORM_LIST } from "../../../config/platformsConfig";

const ASSIGNMENT_STATUSES = [
  "invited",
  "accepted",
  "in_progress",
  "delivered",
  "paid",
];

export default function CampaignCreatorsModal({
  campaign,
  onClose,
  onAddCreator,
  onUpdateCreatorStatus,
  onRemoveCreator,
}) {
  const [creatorName, setCreatorName] = useState("");
  const [platform, setPlatform] = useState("youtube");
  const [deliverable, setDeliverable] = useState("");
  const [fee, setFee] = useState("0");
  const [adding, setAdding] = useState(false);

  if (!campaign) return null;

  const handleAdd = async (e) => {
    e.preventDefault();
    setAdding(true);
    try {
      await onAddCreator(campaign.id, {
        creator_name: creatorName.trim(),
        platform,
        deliverable: deliverable.trim(),
        fee: Number(fee) || 0,
        status: "invited",
      });
      setCreatorName("");
      setDeliverable("");
      setFee("0");
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Assigned Creators — {campaign.title}
            </h2>
            <p className="text-xs text-slate-500">
              {campaign.brand_name} · Budget: $
              {Number(campaign.budget || 0).toLocaleString()}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          {/* Add Creator Form */}
          <form
            onSubmit={handleAdd}
            className="grid grid-cols-1 gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2"
          >
            <input
              type="text"
              value={creatorName}
              onChange={(e) => setCreatorName(e.target.value)}
              placeholder="Creator Name"
              required
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
            />
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
            >
              {PLATFORM_LIST.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={deliverable}
              onChange={(e) => setDeliverable(e.target.value)}
              placeholder="Deliverable (e.g., 2 Shorts + 1 Reel)"
              required
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
            />
            <div className="flex gap-2">
              <input
                type="number"
                min="0"
                step="any"
                value={fee}
                onChange={(e) => setFee(e.target.value)}
                placeholder="Fee ($)"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={adding}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {adding ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Plus className="h-3.5 w-3.5" />
                )}
                Add
              </button>
            </div>
          </form>

          {/* Existing Assignments */}
          <div className="space-y-2">
            {!campaign.creators || campaign.creators.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 py-8 text-center text-xs text-slate-400">
                No creators assigned to this campaign yet.
              </p>
            ) : (
              campaign.creators.map((c) => (
                <div
                  key={c.id}
                  className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {c.creator_name}{" "}
                      <span className="ml-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-600">
                        {c.platform}
                      </span>
                    </p>
                    <p className="text-xs text-slate-500">
                      {c.deliverable} ·{" "}
                      <span className="font-semibold text-slate-700">
                        ${Number(c.fee || 0).toLocaleString()}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={c.status}
                      onChange={(e) =>
                        onUpdateCreatorStatus(campaign.id, c.id, {
                          status: e.target.value,
                        })
                      }
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700"
                    >
                      {ASSIGNMENT_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st.replace("_", " ").toUpperCase()}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => onRemoveCreator(campaign.id, c.id)}
                      className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                      title="Remove creator"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
