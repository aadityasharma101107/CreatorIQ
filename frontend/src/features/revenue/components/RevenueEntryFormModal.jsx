import { useState, useEffect } from "react";
import { X, Loader2 } from "lucide-react";
import { PLATFORM_LIST } from "../../../config/platformsConfig";
import { createRevenueEntry, updateRevenueEntry } from "../services/revenueApi";

const REVENUE_SOURCES = [
  { value: "sponsorship", label: "Sponsorships" },
  { value: "ad_revenue", label: "Ad Revenue" },
  { value: "affiliate", label: "Affiliate Marketing" },
  { value: "brand_collaboration", label: "Brand Collaborations" },
  { value: "subscription", label: "Subscription Revenue" },
];

const STATUS_OPTIONS = [
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "paid", label: "Paid" },
  { value: "cancelled", label: "Cancelled" },
];

export default function RevenueEntryFormModal({
  isOpen,
  onClose,
  onSaved,
  defaultPlatform = "youtube",
  role = "creator",
  initialEntry = null, // Pass an entry object to edit, or null to create
}) {
  const isSponsorRole = role === "agency" || role === "marketing_team";
  const isEditing = Boolean(initialEntry);

  const [platform, setPlatform] = useState(defaultPlatform);
  const [source, setSource] = useState(isSponsorRole ? "sponsorship" : "ad_revenue");
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [status, setStatus] = useState("confirmed");
  const [transactionDate, setTransactionDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [notes, setNotes] = useState("");
  const [details, setDetails] = useState({});

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);

    if (initialEntry) {
      setPlatform(initialEntry.platform || defaultPlatform);
      setSource(initialEntry.source || "sponsorship");
      setTitle(initialEntry.title || "");
      setAmount(initialEntry.amount ?? "");
      setCurrency(initialEntry.currency || "USD");
      setStatus(initialEntry.status || "confirmed");
      setTransactionDate(
        initialEntry.transaction_date || new Date().toISOString().split("T")[0]
      );
      setNotes(initialEntry.notes || "");
      setDetails(initialEntry.details || {});
    } else {
      setPlatform(defaultPlatform);
      setSource(isSponsorRole ? "sponsorship" : "ad_revenue");
      setTitle("");
      setAmount("");
      setCurrency("USD");
      setStatus(isSponsorRole ? "pending" : "confirmed");
      setTransactionDate(new Date().toISOString().split("T")[0]);
      setNotes("");
      setDetails({});
    }
  }, [isOpen, initialEntry, defaultPlatform, isSponsorRole]);

  if (!isOpen) return null;

  const updateDetail = (key, value) => {
    setDetails((prev) => ({ ...prev, [key]: value }));
  };

  const handleSourceChange = (newSource) => {
    setSource(newSource);
    setDetails({}); // Reset custom fields when switching source
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!title.trim() || !amount || Number(amount) <= 0) {
      setError("Please enter a valid title and amount greater than 0.");
      return;
    }

    setSubmitting(true);
    const cleanedDetails = Object.fromEntries(
        Object.entries(details).filter(([_, v]) => v !== "" && v !== null && v !== undefined)
    );
    try {
      const payload = {
        platform: platform.toLowerCase(),
        source,
        title: title.trim(),
        amount: Number(amount),
        currency: currency.toUpperCase(),
        status,
        transaction_date: transactionDate,
        details: cleanedDetails,
        notes: notes.trim() || null,
      };

      if (isEditing) {
        await updateRevenueEntry(initialEntry.id, payload);
      } else {
        await createRevenueEntry(payload);
      }

      onSaved?.();
      onClose();
    } catch (err) {
      const detail = err?.response?.data?.detail;
      if (Array.isArray(detail)) {
        // Format FastAPI 422 validation errors into a readable string
        const messages = detail.map((item) => {
          const field = item.loc ? item.loc[item.loc.length - 1] : "field";
          return `${field}: ${item.msg}`;
        });
        setError(messages.join(" | "));
      } else if (typeof detail === "string") {
        setError(detail);
      } else {
        setError("Failed to save revenue entry. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {isEditing
                ? "Edit Revenue Entry"
                : isSponsorRole
                ? "Issue Sponsorship / Deal"
                : "Log Revenue Entry"}
            </h2>
            <p className="text-xs text-slate-500">
              {isSponsorRole
                ? "Assign a sponsorship or brand collaboration budget to a creator."
                : "Track incoming earnings with custom fields per revenue source."}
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

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          {/* Core Fields Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Revenue Source
              </label>
              <select
                value={source}
                onChange={(e) => handleSourceChange(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                {REVENUE_SOURCES.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Platform
              </label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                {PLATFORM_LIST.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {isSponsorRole ? "Deal / Campaign Title" : "Entry Title"}
              </label>
              <input
                type="text"
                required
                placeholder={
                  isSponsorRole
                    ? "e.g., Q4 Product Launch Sponsorship"
                    : "e.g., November YouTube AdSense Payout"
                }
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Amount
              </label>
              <div className="flex gap-2">
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-24 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                >
                  <option value="USD">USD</option>
                  <option value="INR">INR</option>
                  <option value="EUR">EUR</option>
                </select>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Transaction Date
              </label>
              <input
                type="date"
                required
                value={transactionDate}
                onChange={(e) => setTransactionDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            {isSponsorRole && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Target Creator Handle
                </label>
                <input
                  type="text"
                  placeholder="@creatorhandle"
                  value={details.target_creator_handle || ""}
                  onChange={(e) =>
                    updateDetail("target_creator_handle", e.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            )}
          </div>

          {/* Dynamic Source-Specific Fields */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <h3 className="mb-3 text-xs font-bold tracking-wide text-slate-600 uppercase">
              {REVENUE_SOURCES.find((s) => s.value === source)?.label} Details
            </h3>

            {source === "sponsorship" && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="Brand / Sponsor Name"
                  value={details.brand_name || ""}
                  onChange={(e) => updateDetail("brand_name", e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Deliverable Type (e.g., 60s Integration)"
                  value={details.deliverable_type || ""}
                  onChange={(e) =>
                    updateDetail("deliverable_type", e.target.value)
                  }
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
                <input
                  type="date"
                  placeholder="Contract Due Date"
                  value={details.contract_due_date || ""}
                  onChange={(e) =>
                    updateDetail("contract_due_date", e.target.value)
                  }
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  placeholder="Commission % (optional)"
                  value={details.commission_pct || ""}
                  onChange={(e) =>
                    updateDetail("commission_pct", e.target.value)
                  }
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
            )}

            {source === "ad_revenue" && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="Ad Network (e.g., YouTube AdSense)"
                  value={details.ad_network || ""}
                  onChange={(e) => updateDetail("ad_network", e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  min="0"
                  placeholder="Monetized Views"
                  value={details.monetized_views || ""}
                  onChange={(e) =>
                    updateDetail("monetized_views", e.target.value)
                  }
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="RPM (Revenue per 1K views)"
                  value={details.rpm || ""}
                  onChange={(e) => updateDetail("rpm", e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="CPM (Cost per 1K impressions)"
                  value={details.cpm || ""}
                  onChange={(e) => updateDetail("cpm", e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
            )}

            {source === "affiliate" && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="Affiliate Program (e.g., Amazon Associates)"
                  value={details.affiliate_program || ""}
                  onChange={(e) =>
                    updateDetail("affiliate_program", e.target.value)
                  }
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Tracking / Promo Code"
                  value={details.tracking_code || ""}
                  onChange={(e) =>
                    updateDetail("tracking_code", e.target.value)
                  }
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  min="0"
                  placeholder="Clicks"
                  value={details.clicks || ""}
                  onChange={(e) => updateDetail("clicks", e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  min="0"
                  placeholder="Conversions"
                  value={details.conversions || ""}
                  onChange={(e) => updateDetail("conversions", e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  placeholder="Commission Rate %"
                  value={details.commission_rate || ""}
                  onChange={(e) =>
                    updateDetail("commission_rate", e.target.value)
                  }
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm sm:col-span-2"
                />
              </div>
            )}

            {source === "brand_collaboration" && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="Brand Name"
                  value={details.brand_name || ""}
                  onChange={(e) => updateDetail("brand_name", e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Campaign Name"
                  value={details.campaign_name || ""}
                  onChange={(e) =>
                    updateDetail("campaign_name", e.target.value)
                  }
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Collaboration Type (e.g., Reel + Story)"
                  value={details.collab_type || ""}
                  onChange={(e) => updateDetail("collab_type", e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  min="1"
                  placeholder="Deliverable Count"
                  value={details.deliverable_count || ""}
                  onChange={(e) =>
                    updateDetail("deliverable_count", e.target.value)
                  }
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
            )}

            {source === "subscription" && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="Membership Tier (e.g., Pro Members)"
                  value={details.platform_tier || ""}
                  onChange={(e) =>
                    updateDetail("platform_tier", e.target.value)
                  }
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
                <select
                  value={details.billing_cycle || "monthly"}
                  onChange={(e) =>
                    updateDetail("billing_cycle", e.target.value)
                  }
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="monthly">Monthly</option>
                  <option value="annual">Annual</option>
                </select>
                <input
                  type="number"
                  min="0"
                  placeholder="Active Subscribers"
                  value={details.active_subscribers || ""}
                  onChange={(e) =>
                    updateDetail("active_subscribers", e.target.value)
                  }
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  min="0"
                  placeholder="Churn Count"
                  value={details.churn_count || ""}
                  onChange={(e) => updateDetail("churn_count", e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Notes (Optional)
            </label>
            <textarea
              rows={2}
              placeholder="Payment terms, invoice number, or extra details..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          {/* Footer Buttons */}
          <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {isEditing
                ? "Save Changes"
                : isSponsorRole
                ? "Issue Sponsorship"
                : "Save Revenue Entry"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
