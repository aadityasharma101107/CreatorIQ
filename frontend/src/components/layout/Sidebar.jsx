import { NavLink, useLocation, matchPath } from "react-router-dom";
import { getPlatformConfig } from "../../config/platformsConfig";
import { useAuth } from "../../features/auth/hooks/useAuth";
import { useState } from "react";
import { Plus } from "lucide-react";
import { PLATFORM_LIST } from "../../config/platformsConfig";
import RevenueEntryFormModal from "../../features/revenue/components/RevenueEntryFormModal";

const PLATFORM_SUB_TABS = [
  { label: "Content Analytics", path: "content-analytics", roles: ["creator", "agency", "marketing_team"] },
  { label: "Growth & Trend Charts", path: "overview", roles: ["creator", "agency", "marketing_team"] },
  { label: "Audience Demographics", path: "audience", roles: ["creator", "agency", "marketing_team"] },
  { label: "Revenue Analytics", path: "revenue", roles: ["creator", "agency", "marketing_team"] },
];

const ROLE_EXTRA_LINKS = {
  agency: [
    { label: "Roster & Deals", path: "/dashboard/roster", badge: "AG" },
  ],
  marketing_team: [
    { label: "Campaigns & ROI", path: "/dashboard/campaigns", badge: "MK" },
  ],
  creator: [],
};

export default function Sidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const [isRevenueModalOpen, setIsRevenueModalOpen] = useState(false);
  const role = (user?.role || "creator").toLowerCase();
  const isAdmin = role === "admin";
  const isMarketing = role === "marketing_team";
  const isAgency = role === "agency";
  const isSponsorRole = role === "agency" || role === "marketing_team";


  // Detect active platform from /dashboard/:platform/:tab
  const matchedPlatformRoute = matchPath(
    { path: "/dashboard/:platformId/*", end: false },
    pathname
  );
  const rawPlatformId = matchedPlatformRoute?.params?.platformId;
  const activePlatform =
    rawPlatformId && rawPlatformId !== "overview" && rawPlatformId !== "platforms"
      ? getPlatformConfig(rawPlatformId)
      : null;
  const targetPlatformId = activePlatform?.id || "youtube";
  const sectionLabel = activePlatform ? `${activePlatform.name} Views` : "Analytics";
  // Filter sub-tabs by current user role
  const visibleSubTabs = PLATFORM_SUB_TABS.filter((tab) =>
    tab.roles.includes(role)
  );

  // Role-specific extra links for agency / marketing_team
  const extraRoleLinks = ROLE_EXTRA_LINKS[role] || [];

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
      isActive
        ? "bg-indigo-50 text-indigo-700 font-semibold"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    }`;

    const subTabClass = ({ isActive }) =>
    `flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition ${
      isActive
        ? "bg-indigo-100/80 text-indigo-800 font-semibold"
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
          {isAdmin ? (
            <div>
              <p className="mb-2 px-3 text-xs font-semibold tracking-wider text-slate-400 uppercase">
                Administration
              </p>
              <NavLink
                to="/dashboard/admin"
                onClick={onClose}
                className={navLinkClass}
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-indigo-100 text-[10px] font-bold text-indigo-700">
                  ADM
                </span>
                <span>Dashboard</span>
              </NavLink>
              <NavLink
                to="/dashboard/notifications"
                onClick={onClose}
                className={navLinkClass}
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-rose-100 text-[10px] font-bold text-rose-700">
                  ALT
                </span>
                <span>Alerts</span>
              </NavLink>
            </div>
          ) : (
            <>
                  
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
              

            {/* Role-Specific Workspace (Agency / Marketing Team) */}
              {extraRoleLinks.length > 0 && (
                <div>
                  <p className="mb-2 px-3 text-xs font-semibold tracking-wider text-slate-400 uppercase">
                    {role === "agency" ? "Agency Workspace" : "Marketing Workspace"}
                  </p>
                  <nav className="space-y-1">
                    {extraRoleLinks.map((item) => (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        onClick={onClose}
                        className={navLinkClass}
                      >
                        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-indigo-100 text-[11px] font-bold text-indigo-700">
                          {item.badge}
                        </span>
                        <span>{item.label}</span>
                      </NavLink>
                    ))}
                  </nav>
                </div>
              )}

              {/* Active Platform Sub-Tabs (Content Analytics, Growth Analysis, Audience, Revenue) */}
                
              <div>
                <p className="mb-2 px-3 text-xs font-semibold tracking-wider text-slate-400 uppercase">
                  {sectionLabel} 
                </p>
                <nav className="space-y-1 border-l-2 border-indigo-200 ml-3 pl-2">
                  {visibleSubTabs.map((tab) => (
                    <NavLink
                      key={tab.path}
                      to={`/dashboard/${targetPlatformId}/${tab.path}`}
                      onClick={onClose}
                      className={subTabClass}
                    >
                      <span>{tab.label}</span>
                    </NavLink>
                  ))}
                </nav>
              </div>

              <div className="space-y-1"> 
                <NavLink
                  to="/dashboard/platforms"
                  onClick={onClose}
                  className={navLinkClass}
                >
                  <span className="flex w-6 items-center justify-center rounded-md bg-emerald-100 text-[10px] font-bold text-emerald-700">
                    API
                  </span>
                  <span>Social Platforms</span>
                </NavLink>
              {/* Global Quick Action: Log Revenue / Issue Sponsorship */}
                <button
                  type="button"
                  onClick={() => {
                    setIsRevenueModalOpen(true);
                    onClose?.();
                  }}
                  className={`w-full text-left ${navLinkClass({ isActive: isRevenueModalOpen })}`}
                >
                  <span className="flex w-6 items-center justify-center rounded-md bg-amber-100 text-[10px] font-bold text-amber-700">
                    {isSponsorRole ? "SP" : "REV"}
                  </span>
                  <span>{isSponsorRole ? "Issue Sponsorship" : "Add Revenue"}</span>
                </button>
                <NavLink
                  to="/dashboard/reports"
                  onClick={onClose}
                  className={navLinkClass}
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-emerald-100 text-[10px] font-bold text-emerald-700">
                    RPT
                  </span>
                  <span>Reports</span>
                </NavLink>
                <NavLink
                to="/dashboard/notifications"
                onClick={onClose}
                className={navLinkClass}
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-amber-100 text-[10px] font-bold text-amber-700">
                    NTF
                  </span>
                  <span>Notifications</span>
                </NavLink>

                <NavLink
                  to="/dashboard/report-issue"
                  onClick={onClose}
                  className={navLinkClass}
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-rose-100 text-[10px] font-bold text-rose-700">
                    ISS
                  </span>
                  <span>Report Issue</span>
                </NavLink>
                {isMarketing && (
                  <NavLink
                    to="/dashboard/campaigns"
                    onClick={onClose}
                    className={navLinkClass}
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-purple-100 text-[10px] font-bold text-purple-700">
                      CMP
                    </span>
                    <span>Campaigns</span>
                  </NavLink>
                )}

                {isAgency && (
                  <NavLink
                    to="/dashboard/roster"
                    onClick={onClose}
                    className={navLinkClass}
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-sky-100 text-[10px] font-bold text-sky-700">
                      RST
                    </span>
                    <span>Roster</span>
                  </NavLink>
                )}
              </div>   

            </>
          )}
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
      {/* Global Revenue Entry Modal */}
      {!isAdmin && (
        <RevenueEntryFormModal
          isOpen={isRevenueModalOpen}
          onClose={() => setIsRevenueModalOpen(false)}
          onSaved={() => window.dispatchEvent(new Event("revenue:updated"))}
          defaultPlatform={activePlatform?.id || "youtube"}
          role={role}
        />
      )}
    </>
  );
}
