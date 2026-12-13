import { Navigate } from "react-router-dom";
import RegisterForm from "../../features/auth/components/RegisterForm";
import { useAuth } from "../../features/auth/hooks/useAuth";

export default function RegisterPage() {
  const { isAuthenticated, isLoading } = useAuth();

  if (!isLoading && isAuthenticated) {
    return <Navigate to="/dashboard/youtube/content-analytics" replace />;
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <RegisterForm />
    </main>
  );
}