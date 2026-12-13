import { Navigate } from "react-router-dom";
import LoginForm from "../../features/auth/components/LoginForm";
import { useAuth } from "../../features/auth/hooks/useAuth";

export default function LoginPage() {
  const { isAuthenticated, isLoading } = useAuth();

  if (!isLoading && isAuthenticated) {
    return <Navigate to="/dashboard/youtube/content-analytics" replace />;
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <LoginForm />
    </main>
  );
}