import { Navigate, Route, Routes, } from "react-router-dom";
import { ROLES } from "../config/rolesConfig";
// import Can from "../features/auth/components/Can";
// import ProtectedRoute from "../features/auth/components/ProtectedRoute";
import RoleGuard from "../features/auth/components/RoleGuard";
import { useAuth } from "../features/auth/hooks/useAuth";
import LoginPage from "../pages/auth/LoginPage";
import RegisterPage from "../pages/auth/RegisterPage";
import UnauthorizedPage from "../pages/auth/UnauthorizedPage";
import SocialPlatformsPage from "../pages/dashboard/SocialPlatformsPage";

import DashboardLayout from "../components/layout/DashboardLayout";
import AdminDashboardPage from "../pages/dashboard/admin/AdminDashboardPage";

// import AuthPage from "../pages/auth/AuthPage";
import ReportsPage from "../pages/dashboard/reports/ReportsPage";
import NotificationsPage from "../pages/dashboard/notifications/NotificationsPage";
import ReportIssuePage from "../pages/dashboard/notifications/ReportIssuePage";

import AudiencePage from "../pages/dashboard/platform/AudiencePage";
import ContentAnalyticsPage from "../pages/dashboard/platform/ContentAnalyticsPage";
import OverviewPage from "../pages/dashboard/platform/OverviewPage";
import PlatformLayout from "../pages/dashboard/platform/PlatformLayout";
import RevenuePage from "../pages/dashboard/platform/RevenuePage";
import AllplatformsPage from "../pages/dashboard/unified_overview/AllPlatformsPage";
import CampaignsPage from "../pages/dashboard/campaigns/CampaignsPage";
import RosterPage from "../pages/dashboard/roster/RosterPage";

// const PLATFORMS = ["youtube", "instagram", "x", "tiktok", "facebook", "linkedin"];

// Temporary starter view to verify Auth + RBAC + Dynamic Platform routing before Phase 3

function AdminRoute({ children }) {
  const { user } = useAuth();
  const role = (user?.role || "").toLowerCase();
  if (role !== "admin") {
    return <Navigate to="/dashboard/overview" replace />;
  }
  return children;
}

function DashboardIndexRedirect() {
  const { user } = useAuth();
  const role = (user?.role || "").toLowerCase();
  return (
    <Navigate
      to={role === "admin" ? "/dashboard/admin" : "/dashboard/overview"}
      replace
    />
  );
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Auth Routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />

            {/* Protected Dashboard Routes */}
      <Route
        element={
          <RoleGuard
            allowedRoles={[
              ROLES.CREATOR,
              ROLES.AGENCY,
              ROLES.MARKETING_TEAM,
              ROLES.ADMIN || "admin",
            ]}
          />
        }
      >
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<DashboardIndexRedirect />} />
          <Route path="/dashboard/overview" element={<AllplatformsPage />} />
          <Route path="/dashboard/platforms" element={<SocialPlatformsPage />} />
          <Route
            path="/dashboard/admin"
            element={
              <AdminRoute>
                <AdminDashboardPage />
              </AdminRoute>
            }
          />
          <Route
            path="/dashboard/reports"
            element={
              <RoleGuard
                allowedRoles={[
                  ROLES.CREATOR,
                  ROLES.AGENCY,
                  ROLES.MARKETING_TEAM,
                ]}
              >
                <ReportsPage />
              </RoleGuard>
            }
          />
          <Route path="/dashboard/notifications" element={<NotificationsPage />} />
          <Route
            path="/dashboard/report-issue"
            element={
              <RoleGuard
                allowedRoles={[
                  ROLES.CREATOR,
                  ROLES.AGENCY,
                  ROLES.MARKETING_TEAM,
                ]}
              >
                <ReportIssuePage />
              </RoleGuard>
            }
          />
          <Route
            path="/dashboard/campaigns"
            element={
              <RoleGuard allowedRoles={[ROLES.MARKETING_TEAM]}>
                <CampaignsPage />
              </RoleGuard>
            }
          />

          <Route
            path="/dashboard/roster"
            element={
              <RoleGuard allowedRoles={[ROLES.AGENCY]}>
                <RosterPage />
              </RoleGuard>
            }
          />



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
      <Route path="/" element={<DashboardIndexRedirect />} />
      <Route path="*" element={<DashboardIndexRedirect />} />

    </Routes>
  );
}