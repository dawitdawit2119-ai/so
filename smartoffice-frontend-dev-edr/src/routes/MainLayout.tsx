import { Outlet, useNavigate } from "react-router-dom";
import Header from "@/record-management/components/common/Header";
import { useSidebar } from "@/shared/common/ui/sidebar";
import { PositionSelect } from "@/record-management/components/positionSelection";
import Cookies from "js-cookie";
import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";
import { useUserDetail } from "@/record-management/components/hooks/useUserDetail";
import { useAuthUser } from "@/shared/hooks/useAuthUser";
import { useReportByHooks } from "@/record-management/components/hooks/useReportByHooks";
import { useDelegations } from "@/record-management/components/hooks/useDelegations";
import clsx from "clsx";

export const MainLayout = () => {
  const { toggleSidebar } = useSidebar();
  const navigate = useNavigate();
  const { userDetails, unFilteredUserDetails } = useAuthUser();
  const { permissionKeys } = useUserDetail(userDetails);
  const currentPosition = Cookies.get("current-position-id");
  const RO = permissionKeys.includes("can:dispatchRecords");
  const { t } = useTranslation();
  const baseParams = {
    skip: 0,
    take: 200,
    orderBy: "employeePosition.createdAt:DESC",
  };
  const { mydelegated } = useDelegations(baseParams);
  const allPositions = Array.isArray(unFilteredUserDetails?.employee)
    ? unFilteredUserDetails.employee.flatMap((emp) => emp?.positions ?? [])
    : [];
  const selectablePositions = [
    ...(allPositions?.filter((pos) => !pos.isDelegate) ?? []),
    ...(mydelegated?.filter((pos: { isCurrent: boolean }) => pos.isCurrent) ??
      []),
  ];
  const dis = selectablePositions.length > 1;
  const [showError, setShowError] = useState(false);
  const [countdown, setCountdown] = useState(5);

  // Initialize useReportByHooks on app start to cache report data
  useReportByHooks();
  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout> | null = null;
    if (!currentPosition) {
      timeout = setTimeout(() => setShowError(true), 300); // delay in ms
    } else {
      setShowError(false);
    }
    return () => {
      if (timeout) clearTimeout(timeout);
    };
  }, [currentPosition]);

  useEffect(() => {
    if (!showError || currentPosition) {
      setCountdown(5);
      return;
    }

    setCountdown(5);

    const interval = setInterval(() => {
      setCountdown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);

    const redirectTimeout = setTimeout(() => {
      navigate("/login", { replace: true });
    }, 5000);

    return () => {
      clearInterval(interval);
      clearTimeout(redirectTimeout);
    };
  }, [showError, currentPosition, navigate]);

  const hasUserContext = Boolean(unFilteredUserDetails);

  return (
    <div className="w-full  flex flex-col min-h-screen">
      {hasUserContext && <Header onToggleSidebar={toggleSidebar} />}
      {hasUserContext && dis && (
        <div
          className={clsx(
            "w-full flex justify-end my-1 px-5 sm:px-5",
            RO ? "pt-2 md:pt-3" : "pt-8",
          )}>
          <PositionSelect />
        </div>
      )}

      {/* Main content */}
      <div
        className={clsx(
          "w-full flex-1 overflow-x-auto px-0",
          RO ? "py-0 mt-0" : dis ? "py-0" : "py-1",
        )}>
        {currentPosition ? (
          <Outlet />
        ) : showError ? (
          <div className="flex flex-col items-center justify-center h-full p-6 bg-red-50 border border-red-200 rounded-lg">
            <h2 className="text-xl font-semibold text-red-700">
              {t("msg.accessDenied")}
            </h2>
            <p className="mt-2 text-lg text-red-600 text-center max-w-sm">
              {t("msg.accessDeniedmsg3")}
            </p>
            <p className="mt-4 text-sm font-medium text-red-500 text-center">
              {t("msg.redirecting")} {countdown}s
            </p>
          </div>
        ) : (
          <div></div>
        )}
      </div>
    </div>
  );
};
