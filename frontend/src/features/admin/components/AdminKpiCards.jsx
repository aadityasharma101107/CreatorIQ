import {
  Users,
  Video,
  Building2,
  Megaphone,
  Share2,
  DollarSign,
} from "lucide-react";

const formatCurrency = (val) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number(val || 0));

export default function AdminKpiCards({ kpis }) {
  const cards = [
    {
      label: "Total Users",
      value: kpis?.total_users ?? 0,
      sub: `${kpis?.admins_count ?? 0} admin(s)`,
      icon: Users,
      iconBg: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Creators",
      value: kpis?.creators_count ?? 0,
      sub: "Content creator accounts",
      icon: Video,
      iconBg: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Agencies",
      value: kpis?.agencies_count ?? 0,
      sub: "Agency manager accounts",
      icon: Building2,
      iconBg: "bg-purple-50 text-purple-600",
    },
    {
      label: "Marketing Teams",
      value: kpis?.marketing_teams_count ?? 0,
      sub: "Brand & campaign teams",
      icon: Megaphone,
      iconBg: "bg-amber-50 text-amber-600",
    },
    {
      label: "Connected Accounts",
      value: kpis?.total_connected_accounts ?? 0,
      sub: "Across all social platforms",
      icon: Share2,
      iconBg: "bg-sky-50 text-sky-600",
    },
    {
      label: "Total Revenue Tracked",
      value: formatCurrency(kpis?.total_revenue_tracked),
      sub: "Excluding cancelled entries",
      icon: DollarSign,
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
