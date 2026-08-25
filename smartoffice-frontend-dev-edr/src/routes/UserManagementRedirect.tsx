import { Navigate } from "react-router-dom";
import { useAuth } from "@/shared/context/AuthContext";

export const UserManagementRedirect = () => {
  const { user } = useAuth();
  const roles = user?.roles.map((r) => r.key) || [];

  if (roles.includes("super_admin")) {
    return <Navigate to="/user-management/dashboard" replace />;
  }

  if (roles.includes("admin") || roles.includes("unit_admin")) {
    return <Navigate to="/user-management/user_management-dashboard" replace />;
  }

  return <Navigate to="/" replace />; // fallback
};
