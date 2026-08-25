import { Navigate } from "react-router-dom";
import { useAuth } from "@/shared/context/AuthContext";
import { hasComplaintVerification } from "@/complaints/utils/complaintVerificationStorage";
import { COMPLAINT_RECORDS_PATH } from "@/complaints/utils/complaintRoutes";

export const ExternalPortalRedirect = () => {
  const { user } = useAuth();
  const userType = user?.userType || "";

  if (hasComplaintVerification()) {
    return <Navigate to={COMPLAINT_RECORDS_PATH} replace />;
  }

  if (
    userType === "external_organization" ||
    userType === "individual"
  ) {
    return <Navigate to={COMPLAINT_RECORDS_PATH} replace />;
  }

  return <Navigate to="/" replace />;
};
