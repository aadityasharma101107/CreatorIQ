import { Sparkles } from "lucide-react";

export default function FinancialInsightsCard({ insights = [] }) {
  return (
    <div className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50/70 to-white p-5 shadow-xs">
      <div className="mb-3 flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
          <Sparkles className="h-4 w-4" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-slate-900">Financial Insights</h3>
          <p className="text-xs text-slate-500">
            Automated takeaways based on your logged revenue and deals
          </p>
        </div>
      </div>

      {insights.length === 0 ? (
        <p className="text-xs text-slate-500">
          Add revenue entries to generate monetization insights.
        </p>
      ) : (
        <ul className="space-y-2">
          {insights.map((text, index) => (
            <li
              key={index}
              className="flex items-start gap-2.5 rounded-xl border border-indigo-100/80 bg-white px-3.5 py-2.5 text-sm text-slate-700"
            >
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
              <span>{text}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
