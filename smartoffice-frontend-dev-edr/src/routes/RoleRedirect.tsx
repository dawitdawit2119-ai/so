import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/shared/context/AuthContext";

export const RoleRedirect = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      navigate("/", { replace: true });
      return;
    }

    const hasRole = (key: string) => {
      return user.roles.some((role) => role.key === key);
    };

    if (hasRole("super_admin")) {
      navigate("/dashboard", { replace: true });
    } else if (hasRole("admin") || hasRole("unit_admin")) {
      navigate("/user_management", { replace: true });
    } else {
      navigate("/", { replace: true });
    }
  }, [user, loading]);

  return null;
};
