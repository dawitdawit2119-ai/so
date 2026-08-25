import { Navigate, Outlet } from "react-router-dom";
import Cookies from "js-cookie";
import { useAuth } from "@/shared/context/AuthContext";

interface PrivateRouteProps {
  allowedRoles?: string[];
  allowedUserTypes?: string[];
}

export const PrivateRoute = ({ allowedRoles,allowedUserTypes }: PrivateRouteProps) => {
  const token = Cookies.get("auth-token");
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!token || !user) {
    return <Navigate to="/" replace />;
  }

  const userRoles = user.roles.map((r) => r.key);
  const isAllowed =
    !allowedRoles || userRoles.some((role) => allowedRoles.includes(role));
    const isAllowedUserType =
      !allowedUserTypes ||
      allowedUserTypes.includes(user.userType);
  if (!isAllowed || !isAllowedUserType) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};
