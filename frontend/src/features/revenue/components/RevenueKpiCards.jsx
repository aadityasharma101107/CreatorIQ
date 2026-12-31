import {
  DollarSign,
  CheckCircle2,
  Clock,
  Handshake,
  TrendingUp,
  Eye,
} from "lucide-react";

const formatCurrency = (val, currency = "USD") =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(Number(val || 0));

export default function RevenueKpiCards({ kpis, role = "creator", currency = "USD" }) {
  const isSponsorRole = role === "agency" || role === "marketing_team";

  const cards = [
    {
      label: isSponsorRole ? "Total Budget / Spend" : "Total Revenue",
      value: formatCurrency(kpis?.total_revenue, currency),
      sub: `${kpis?.total_entries || 0} active entries`,
      icon: DollarSign,
      iconBg: "bg-indigo-50 text-indigo-600",
    },
    {
      label: isSponsorRole ? "Paid Out" : "Paid Earnings",
      value: formatCurrency(kpis?.paid_revenue, currency),
      sub: `Confirmed: ${formatCurrency(kpis?.confirmed_revenue, currency)}`,
      icon: CheckCircle2,
      iconBg: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Pending",
      value: formatCurrency(kpis?.pending_revenue, currency),
      sub: isSponsorRole ? "Awaiting settlement" : "Awaiting payout",
      icon: Clock,
      iconBg: "bg-amber-50 text-amber-600",
    },
    {
      label: "Sponsorships & Collabs",
      value: formatCurrency(
        (kpis?.sponsorship_total || 0) + (kpis?.brand_collab_total || 0),
        currency
      ),
      sub: `Ads: ${formatCurrency(kpis?.ad_revenue_total, currency)}`,
      icon: Handshake,
      iconBg: "bg-purple-50 text-purple-600",
    },
    {
      label: "Average Ad RPM",
      value: formatCurrency(kpis?.average_rpm, currency),
      sub: "Per 1,000 monetized views",
      icon: TrendingUp,
      iconBg: "bg-sky-50 text-sky-600",
    },
    {
      label: "Monetized Views",
      value: Number(kpis?.total_monetized_views || 0).toLocaleString(),
      sub: `Affiliate + Subs: ${formatCurrency(
        (kpis?.affiliate_total || 0) + (kpis?.subscription_total || 0),
        currency
      )}`,
      icon: Eye,
      iconBg: "bg-rose-50 text-rose-600",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="flex items-start justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <div className="min-w-0">
              <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                {card.label}
              </p>
              <p className="mt-2 truncate text-2xl font-bold text-slate-900">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-slate-500">{card.sub}</p>
            </div>
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${card.iconBg}`}
            >
              <Icon className="h-5 w-5" />
            </div>
          </div>
        );
      })}
    </div>
  );
}
