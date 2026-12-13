import { useParams } from "react-router-dom";
import { getPlatformConfig } from "../../config/platformsConfig";
import { useAuth } from "../../features/auth/hooks/useAuth";

export default function Header({ onOpenSidebar }) {
  const { platform } = useParams();
  const { user } = useAuth();

  const currentPlatform = platform ? getPlatformConfig(platform) : null;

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

        <div className="flex items-center gap-2.5">
          <span className="text-sm font-semibold text-slate-900 sm:text-base">
            {currentPlatform
              ? `${currentPlatform.name} Content Analytics`
              : "All Platforms Overview"}
          </span>
          {currentPlatform && (
            <span
              className={`rounded-md border px-2 py-0.5 text-xs font-bold ${currentPlatform.badgeClass}`}
            >
              {currentPlatform.shortName}
            </span>
          )}
        </div>
      </div>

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