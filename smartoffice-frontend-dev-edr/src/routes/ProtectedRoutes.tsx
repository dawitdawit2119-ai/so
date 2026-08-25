import { useHas } from "@/shared/hooks/useHas";
import { Permission } from "@/permissions";
import { Navigate, Outlet } from "react-router-dom";

const ProtectedRoute = ({ perms }: { perms: Permission[] }) =>
  useHas(perms) ? <Outlet /> : <Navigate to="/login" replace />;

export default ProtectedRoute;
