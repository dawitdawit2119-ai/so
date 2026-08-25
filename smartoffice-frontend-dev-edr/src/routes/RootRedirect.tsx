import { Navigate } from "react-router-dom";
import { useAuth } from "@/shared/context/AuthContext";
import LandingPage from "@/layout/landingpage";
import SmartOfficeLoader from "@/shared/components/SmartOfficeLoader";
import {
  useTenantConfig,
  resolveModuleConfig,
} from "@/layout/components/TenantConfig";
import { hasComplaintVerification } from "@/complaints/utils/complaintVerificationStorage";
import { COMPLAINT_RECORDS_PATH } from "@/complaints/utils/complaintRoutes";

const MODULE_PATHS: Record<string, string> = {
  recordManagement: "/record-management/dashboard",
  performance: "/performance-management/plan-years",
  objective: "/objective-management/plan-years",
  dms: "/dms/dashboard",
};

export const RootRedirect = () => {
  const { user, loading } = useAuth();
  const { config: tenantConfig } = useTenantConfig();

  if (loading) {
    return <SmartOfficeLoader label="Loading SmartOffice..." />;
  }

  if (!user) {
    return <LandingPage />;
  }

  const roles = Array.isArray(user.roles)
    ? user.roles.map((r) => r?.key).filter(Boolean)
    : [];
  const userType = user.userType;

  if (roles.includes("super_admin")) {
    return <Navigate to="/user-management/dashboard" replace />;
  }

  if (roles.includes("organization_admin") || roles.includes("unit_admin")) {
    return <Navigate to="/user-management/user_management-dashboard" replace />;
  }

  if (hasComplaintVerification()) {
    return <Navigate to={COMPLAINT_RECORDS_PATH} replace />;
  }

  if (userType === "external_organization" || userType === "individual") {
    return <Navigate to={COMPLAINT_RECORDS_PATH} replace />;
  }

  // For regular employees, check which modules are enabled for this tenant
  const modules = resolveModuleConfig(tenantConfig);
  const enabledModulePaths = Object.entries(MODULE_PATHS)
    .filter(([key]) => modules[key as keyof typeof modules])
    .map(([, path]) => path);

  if (enabledModulePaths.length === 1) {
    return <Navigate to={enabledModulePaths[0]} replace />;
  }

  return <Navigate to="/homepage" replace />;
};
