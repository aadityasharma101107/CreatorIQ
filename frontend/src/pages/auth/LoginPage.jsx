import { Navigate } from "react-router-dom";
import LoginForm from "../../features/auth/components/LoginForm";
import { useAuth } from "../../features/auth/hooks/useAuth";

export default function LoginPage() {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (!isLoading && isAuthenticated) {
    const role = String(user?.role || "").trim().toLowerCase();
    const target =
      role === "admin"
        ? "/dashboard/admin"
        : "/dashboard/youtube/content-analytics";
    return <Navigate to={target} replace />;
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <LoginForm />
    </main>
  );
}
