import { useState, useRef, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { getPlatformConfig, PLATFORM_LIST } from "../../config/platformsConfig";
import { useAuth } from "../../features/auth/hooks/useAuth";
import { ChevronDown, Check } from "lucide-react";

export default function Header({ onOpenSidebar }) {
  const { platform } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const isAdmin = String(user?.role || "").trim().toLowerCase() === "admin";

  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const currentPlatform = platform ? getPlatformConfig(platform) : null;

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelectPlatform = (targetPlatformId) => {
    setIsOpen(false);

    if (!targetPlatformId) {
      navigate("/dashboard/overview");
      return;
    }

    // Preserve current sub-tab (e.g., /revenue, /audience) if switching between platforms
    const pathSegments = location.pathname.split("/");
    const currentSubTab = pathSegments[3] || "content-analytics";
    navigate(`/dashboard/${targetPlatformId}/${currentSubTab}`);
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 lg:hidden"
          aria-label="Open menu"
        >
          ☰
        </button>

        {isAdmin ? (
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-100 text-[10px] font-bold text-indigo-700">
              ADM
            </span>
            <span className="text-sm font-semibold text-slate-900">
              Admin Workspace
            </span>
          </div>
        ) : (
          
        
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setIsOpen((prev) => !prev)}
              className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-left transition hover:border-slate-300 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              {currentPlatform ? (
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-md border text-[11px] font-bold ${currentPlatform.badgeClass}`}
                >
                  {currentPlatform.shortName}
                </span>
              ) : (
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-indigo-100 text-[11px] font-bold text-indigo-700">
                  ALL
                </span>
              )}

              <span className="text-sm font-semibold text-slate-900 sm:text-base">
                {currentPlatform
                  ? `${currentPlatform.name} Content Analytics`
                  : "All Platforms Overview"}
              </span>

              <ChevronDown
                className={`h-4 w-4 text-slate-500 transition-transform duration-150 ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            
            {isOpen && (
              <div className="absolute left-0 z-50 mt-2 w-64 origin-top-left rounded-xl border border-slate-200 bg-white py-1.5 shadow-lg ring-1 ring-black/5">
                {/* Overview Section */}
                <div className="px-3 py-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                  Overview
                </div>
                <button
                  type="button"
                  onClick={() => handleSelectPlatform(null)}
                  className={`flex w-full items-center justify-between px-3.5 py-2 text-sm transition ${
                    !currentPlatform
                      ? "bg-indigo-50/70 font-semibold text-indigo-700"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-indigo-100 text-[11px] font-bold text-indigo-700">
                      ALL
                    </span>
                    <span>All Platforms</span>
                  </div>
                  {!currentPlatform && (
                    <Check className="h-4 w-4 text-indigo-600" />
                  )}
                </button>

                <div className="my-1.5 border-t border-slate-100" />

                {/* Channels Section */}
                <div className="px-3 py-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                  Channels
                </div>
                <div className="max-h-64 overflow-y-auto">
                  {PLATFORM_LIST.map((item) => {
                    const isSelected = currentPlatform?.id === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectPlatform(item.id)}
                        className={`flex w-full items-center justify-between px-3.5 py-2 text-sm transition ${
                          isSelected
                            ? "bg-indigo-50/70 font-semibold text-indigo-700"
                            : "text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`flex h-6 w-6 items-center justify-center rounded-md border text-[11px] font-bold ${item.badgeClass}`}
                          >
                            {item.shortName}
                          </span>
                          <span>{item.name}</span>
                        </div>
                        {isSelected && (
                          <Check className="h-4 w-4 text-indigo-600" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

      </div>

      {/* Right Side User Info */}
      <div className="flex items-center gap-3">
        <span className="hidden text-sm font-medium text-slate-600 sm:inline">
          {user?.full_name || "Creator"}
        </span>
        <span className="rounded-md bg-indigo-50 px-2.5 py-1 font-mono text-xs font-semibold text-indigo-700 uppercase">
          {user?.role || "creator"}
        </span>
      </div>
    </header>
  );
}
