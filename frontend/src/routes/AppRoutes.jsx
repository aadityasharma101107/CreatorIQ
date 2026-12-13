import { Navigate, Route, Routes, useParams, Link } from "react-router-dom";
import { ROLES } from "../config/rolesConfig";
import Can from "../features/auth/components/Can";
import ProtectedRoute from "../features/auth/components/ProtectedRoute";
import RoleGuard from "../features/auth/components/RoleGuard";
import { useAuth } from "../features/auth/hooks/useAuth";
import LoginPage from "../pages/auth/LoginPage";
import RegisterPage from "../pages/auth/RegisterPage";
import UnauthorizedPage from "../pages/auth/UnauthorizedPage";


import DashboardLayout from "../components/layout/DashboardLayout";


// import AuthPage from "../pages/auth/AuthPage";

import AudiencePage from "../pages/dashboard/platform/AudiencePage";
import ContentAnalyticsPage from "../pages/dashboard/platform/ContentAnalyticsPage";
import OverviewPage from "../pages/dashboard/platform/OverviewPage";
import PlatformLayout from "../pages/dashboard/platform/PlatformLayout";
import RevenuePage from "../pages/dashboard/platform/RevenuePage";
import AllplatformsPage from "../pages/dashboard/unified_overview/AllPlatformsPage";

const PLATFORMS = ["youtube", "instagram", "x", "tiktok", "facebook", "linkedin"];

// Temporary starter view to verify Auth + RBAC + Dynamic Platform routing before Phase 3


export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Auth Routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />

      {/* Protected Creator Dashboard Routes */}
      <Route element={<RoleGuard allowedRoles={[ROLES.CREATOR, ROLES.AGENCY, ROLES.MARKETING_TEAM]} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard/overview" element={<AllplatformsPage />} />

          {/* Dynamic Multi-Platform Workspace */}
          <Route path="/dashboard/:platform" element={<PlatformLayout />}>
            <Route
              index
              element={<Navigate to="content-analytics" replace />}
            />
            <Route
              path="content-analytics"
              element={<ContentAnalyticsPage />}
            />
            <Route path="overview" element={<OverviewPage />} />
            <Route path="audience" element={<AudiencePage />} />
            <Route path="revenue" element={<RevenuePage />} />
          </Route>
        </Route>
      </Route>

      {/* Default & Catch-all Redirects */}
      <Route path="/" element={<Navigate to="/dashboard/overview" replace />} />
      <Route path="*" element={<Navigate to="/dashboard/overview" replace />} />
    </Routes>
  );
}