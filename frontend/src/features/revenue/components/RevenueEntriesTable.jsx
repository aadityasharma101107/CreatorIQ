import { Pencil, Trash2 } from "lucide-react";

const STATUS_BADGE = {
  paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
  confirmed: "bg-indigo-50 text-indigo-700 border-indigo-200",
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  cancelled: "bg-slate-100 text-slate-500 border-slate-200",
};

const SOURCE_LABEL = {
  sponsorship: "Sponsorship",
  ad_revenue: "Ad Revenue",
  affiliate: "Affiliate",
  brand_collaboration: "Brand Collab",
  subscription: "Subscription",
};

export default function RevenueEntriesTable({
  entries = [],
  onEdit,
  onDelete,
  sourceFilter,
  onSourceFilterChange,
  statusFilter,
  onStatusFilterChange,
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-xs">
      {/* Header + Filters */}
      <div className="flex flex-col gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-900">
            Earnings Reports & Sponsorship Tracking
          </h3>
          <p className="text-xs text-slate-500">
            Filter, edit, or delete logged revenue entries and issued deals
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={sourceFilter}
            onChange={(e) => onSourceFilterChange(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
          >
            <option value="">All Sources</option>
            <option value="sponsorship">Sponsorships</option>
            <option value="ad_revenue">Ad Revenue</option>
            <option value="affiliate">Affiliate</option>
            <option value="brand_collaboration">Brand Collabs</option>
            <option value="subscription">Subscriptions</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="paid">Paid</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold tracking-wider text-slate-500 uppercase">
            <tr>
              <th className="px-5 py-3">Date</th>
              <th className="px-5 py-3">Title</th>
              <th className="px-5 py-3">Source</th>
              <th className="px-5 py-3">Platform</th>
              <th className="px-5 py-3">Amount</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {entries.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-5 py-10 text-center text-xs text-slate-400"
                >
                  No entries match the current filters.
                </td>
              </tr>
            ) : (
              entries.map((entry) => (
                <tr key={entry.id} className="hover:bg-slate-50/70">
                  <td className="whitespace-nowrap px-5 py-3.5 text-xs text-slate-600">
                    {entry.transaction_date}
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-slate-900">{entry.title}</p>
                    {entry.details?.brand_name && (
                      <p className="text-xs text-slate-500">
                        {entry.details.brand_name}
                      </p>
                    )}
                    {entry.details?.target_creator_handle && (
                      <p className="text-xs text-indigo-600">
                        {entry.details.target_creator_handle}
                      </p>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-xs font-medium text-slate-700">
                    {SOURCE_LABEL[entry.source] || entry.source}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-xs font-semibold text-slate-600 uppercase">
                    {entry.platform}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 font-semibold text-slate-900">
                    {entry.currency} {Number(entry.amount).toLocaleString()}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                        STATUS_BADGE[entry.status] || STATUS_BADGE.confirmed
                      }`}
                    >
                      {entry.status}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEdit(entry)}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
                        aria-label="Edit entry"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(entry.id)}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                        aria-label="Delete entry"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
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
