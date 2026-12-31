import { useEffect, useState } from "react";
import { X, Loader2 } from "lucide-react";
import { PLATFORM_LIST } from "../../../config/platformsConfig";

const INITIAL_FORM = {
  creator_name: "",
  handle: "",
  email: "",
  primary_platform: "youtube",
  niche: "",
  followers_count: "0",
  avg_engagement_rate: "0",
  base_rate: "0",
  commission_pct: "15",
  status: "active",
  notes: "",
};

export default function RosterFormModal({
  isOpen,
  editingEntry,
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editingEntry) {
      setForm({
        creator_name: editingEntry.creator_name || "",
        handle: editingEntry.handle || "",
        email: editingEntry.email || "",
        primary_platform: editingEntry.primary_platform || "youtube",
        niche: editingEntry.niche || "",
        followers_count: String(editingEntry.followers_count ?? 0),
        avg_engagement_rate: String(editingEntry.avg_engagement_rate ?? 0),
        base_rate: String(editingEntry.base_rate ?? 0),
        commission_pct: String(editingEntry.commission_pct ?? 15),
        status: editingEntry.status || "active",
        notes: editingEntry.notes || "",
      });
    } else {
      setForm(INITIAL_FORM);
    }
  }, [editingEntry, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSubmit({
        creator_name: form.creator_name.trim(),
        handle: form.handle.trim(),
        email: form.email.trim() || null,
        primary_platform: form.primary_platform,
        niche: form.niche.trim() || null,
        followers_count: Number(form.followers_count) || 0,
        avg_engagement_rate: Number(form.avg_engagement_rate) || 0,
        base_rate: Number(form.base_rate) || 0,
        commission_pct: Number(form.commission_pct) || 15,
        status: form.status,
        notes: form.notes.trim() || null,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
      <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 className="text-lg font-bold text-slate-900">
            {editingEntry ? "Edit Creator" : "Add Creator to Roster"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Creator Name
              </label>
              <input
                type="text"
                name="creator_name"
                value={form.creator_name}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Handle
              </label>
              <input
                type="text"
                name="handle"
                value={form.handle}
                onChange={handleChange}
                placeholder="@creatorhandle"
                required
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Primary Platform
              </label>
              <select
                name="primary_platform"
                value={form.primary_platform}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
              >
                {PLATFORM_LIST.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Niche
              </label>
              <input
                type="text"
                name="niche"
                value={form.niche}
                onChange={handleChange}
                placeholder="Tech, Fitness..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Status
              </label>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
              >
                <option value="active">Active</option>
                <option value="onboarding">Onboarding</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Followers
              </label>
              <input
                type="number"
                name="followers_count"
                min="0"
                value={form.followers_count}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Avg Eng (%)
              </label>
              <input
                type="number"
                name="avg_engagement_rate"
                min="0"
                step="0.01"
                value={form.avg_engagement_rate}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Base Rate ($)
              </label>
              <input
                type="number"
                name="base_rate"
                min="0"
                step="any"
                value={form.base_rate}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Commission (%)
              </label>
              <input
                type="number"
                name="commission_pct"
                min="0"
                max="100"
                step="0.5"
                value={form.commission_pct}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Email (Optional)
            </label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="creator@example.com"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {editingEntry ? "Save Changes" : "Add Creator"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
