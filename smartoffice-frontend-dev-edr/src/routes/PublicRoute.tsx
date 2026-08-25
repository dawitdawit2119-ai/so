import { Navigate, Outlet } from "react-router-dom";
import Cookies from "js-cookie";
import { useAuth } from "@/shared/context/AuthContext";

/**
 * Guards authentication-only pages (signin, signup, forgot/reset password).
 *
 * Inverse of {@link PrivateRoute}: an already-authenticated visitor is bounced
 * to the root, where {@link RootRedirect} forwards them to the landing page
 * appropriate for their role/user type. Unauthenticated visitors pass through.
 *
 * Because it reads auth state from context (hydrated from cookies on mount) it
 * protects both direct URL access and client-side navigation.
 */
export const PublicRoute = () => {
  const token = Cookies.get("auth-token");
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (token && user) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};
