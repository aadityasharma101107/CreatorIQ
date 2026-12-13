import { NavLink } from "react-router-dom";
import { PLATFORM_LIST } from "../../config/platformsConfig";
import { useAuth } from "../../features/auth/hooks/useAuth";

export default function Sidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth();

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
      isActive
        ? "bg-indigo-50 text-indigo-700 font-semibold"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    }`;

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-xs lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white">
              CQ
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              CreatorIQ
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
            aria-label="Close sidebar"
          >
            ✕
          </button>
        </div>

        {/* Navigation Links */}
        <div className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
          <div>
            <p className="mb-2 px-3 text-xs font-semibold tracking-wider text-slate-400 uppercase">
              Overview
            </p>
            <NavLink
              to="/dashboard/overview"
              onClick={onClose}
              className={navLinkClass}
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-indigo-100 text-xs font-bold text-indigo-700">
                ALL
              </span>
              <span>All Platforms</span>
            </NavLink>
          </div>

          <div>
            <p className="mb-2 px-3 text-xs font-semibold tracking-wider text-slate-400 uppercase">
              Channels
            </p>
            <nav className="space-y-1">
              {PLATFORM_LIST.map((platform) => (
                <NavLink
                  key={platform.id}
                  to={`/dashboard/${platform.id}/content-analytics`}
                  onClick={onClose}
                  className={navLinkClass}
                >
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-md border text-[11px] font-bold ${platform.badgeClass}`}
                  >
                    {platform.shortName}
                  </span>
                  <span>{platform.name}</span>
                </NavLink>
              ))}
            </nav>
          </div>
        </div>

        {/* User Profile & Logout Footer */}
        <div className="border-t border-slate-200 p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900">
                {user?.full_name || "Creator"}
              </p>
              <p className="truncate text-xs text-slate-500">{user?.email}</p>
            </div>
            <span className="shrink-0 rounded-md bg-indigo-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-indigo-700 uppercase">
              {user?.role}
            </span>
          </div>

          <button
            type="button"
            onClick={logout}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}