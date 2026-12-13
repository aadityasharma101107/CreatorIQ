// 3. frontend/src/pages/dashboard/platform/RevenuePage.jsx
import { useOutletContext } from "react-router-dom";

export default function RevenuePage() {
  const { platformConfig } = useOutletContext();

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
      <span
        className={`inline-block rounded-md border px-2.5 py-1 text-xs font-bold ${platformConfig.badgeClass}`}
      >
        {platformConfig.name} Monetization
      </span>
      <h2 className="mt-3 text-lg font-bold text-slate-900">
        Revenue & Brand Sponsorship Tracking
      </h2>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
        AdSense / creator fund payouts, estimated RPM, and sponsorship deal
        attribution for {platformConfig.name} will be unlocked in Phase 4.
      </p>
    </div>
  );
}