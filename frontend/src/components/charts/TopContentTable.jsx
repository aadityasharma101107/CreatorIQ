export default function TopContentTable({ items = [], accentColor = "#4F46E5" }) {
  if (!items.length) {
    return (
      <div className="py-10 text-center text-sm text-slate-500">
        No published content items found for this platform yet.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-xs font-semibold tracking-wider text-slate-500 uppercase">
            <th className="py-3 pr-4">Content</th>
            <th className="px-3 py-3">Format</th>
            <th className="px-3 py-3 text-right">Views</th>
            <th className="px-3 py-3 text-right">Likes</th>
            <th className="px-3 py-3 text-right">Comments</th>
            <th className="py-3 pl-3 text-right">Engagement</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {items.map((item) => (
            <tr key={item.id} className="transition hover:bg-slate-50/80">
              <td className="max-w-xs py-3.5 pr-4 font-medium text-slate-900 sm:max-w-md">
                <p className="truncate" title={item.title}>
                  {item.title}
                </p>
                <p className="mt-0.5 text-xs font-normal text-slate-400">
                  {new Date(item.published_at).toLocaleDateString()}
                </p>
              </td>
              <td className="px-3 py-3.5">
                <span className="inline-block rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                  {item.content_type}
                </span>
              </td>
              <td className="px-3 py-3.5 text-right font-semibold text-slate-800">
                {Number(item.views).toLocaleString()}
              </td>
              <td className="px-3 py-3.5 text-right text-slate-600">
                {Number(item.likes).toLocaleString()}
              </td>
              <td className="px-3 py-3.5 text-right text-slate-600">
                {Number(item.comments).toLocaleString()}
              </td>
              <td className="py-3.5 pl-3 text-right">
                <div className="inline-flex items-center gap-2">
                  <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.min(Number(item.engagement_rate) * 8, 100)}%`,
                        backgroundColor: accentColor,
                      }}
                    />
                  </div>
                  <span className="w-12 text-right text-xs font-semibold text-slate-800">
                    {Number(item.engagement_rate).toFixed(2)}%
                  </span>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}