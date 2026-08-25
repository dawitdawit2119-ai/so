import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { NavLink, useLocation } from "react-router-dom";
import { cn } from "@/shared/lib/utils";
import {
  LayoutGrid,
  Upload,
  Download,
  CheckSquare,
  UserCheck,
  FileText,
  LucideIcon,
  Settings,
  Handshake,
  BellRing,
  BarChart3,
} from "lucide-react";
import { useUserDetail } from "../hooks/useUserDetail";
import { useAuthUser } from "@/shared/hooks/useAuthUser";
import Cookies from "js-cookie";
import { useDelegations } from "../hooks/useDelegations";
import Top from "./Top";

import { useReport } from "../hooks/useReport";
import { hasApprovalPermission } from "@/record-management/routes/routes";
import { useReportByHooks } from "../hooks/useReportByHooks";
import { useMyCollaborations } from "../hooks/useMyCollaborations";

interface HeaderProps {
  onToggleSidebar?: () => void;
}

export interface INavTabs {
  icon: LucideIcon;
  isVissible?: boolean;
  label?: string;
  title?: string;
  href?: string;
  url?: string;
  isActive?: boolean;
  count?: boolean;
  isPrimary?: boolean;
  countBadge?: number;
  isUrgent?: boolean;
}

const Header: React.FC<HeaderProps> = ({ onToggleSidebar }) => {
  const baseParams = {
    skip: 0,
    take: 10,
    orderBy: "employeePosition.createdAt:DESC",
  };
  const { t } = useTranslation();
  const location = useLocation();
  const { hasDelegated } = useDelegations(baseParams);
  const { userDetails, selectedPositionPermissionKeys, selectedPosition } =
    useAuthUser();
  const { permissionKeys } = useUserDetail(userDetails);
  const useParentCounts =
    permissionKeys.includes("can:viewParentPositionRecord") &&
    new URLSearchParams(location.search).get("view") === "parent";
  const currentPosition = Cookies.get("current-position-id");
  const canViewApprovalTab = hasApprovalPermission(
    selectedPositionPermissionKeys,
  );
  // Reuse the auth layer's already-normalized active position instead of
  // re-deriving it here. useAuthUser resolves it by matching BOTH `id` and
  // `employeePositionId` (and honors the delegated-position cookie), so a
  // delegate's position is found and `isDelegate` is reliable. The previous
  // local lookup matched `pos.id === selectedPositionId` only — but
  // `selectedPositionId` is normalized to `employeePositionId`, so the find
  // returned undefined and `!undefined` left every tab visible for delegates.
  const canViewDelegationTab = !selectedPosition?.isDelegate;
  const userRoles =
    userDetails?.roles?.map((r: { key: string }) => r.key) || [];
  const showUserManagementShortcut =
    userRoles.includes("admin") ||
    userRoles.includes("unit_admin") ||
    userRoles.includes("super_admin");

  const {
    dashboard,
    ROdashboard,
    TotalDraftExternal,
    TotalDraftInternal,
    TotalDraftCC,
    ROTotalDraftIncoming,
    ROPending,
    TotalUrgentDraftInternal,
    TotalUrgentDraftExternal,
    ROPendingUrgent,
  } = useReport("");
  const { breakdownCounts } = useReportByHooks({
    isSecretary: useParentCounts,
  });
  const { data: draftCollaborations } = useMyCollaborations({
    skip: 0,
    take: 1,
    signStatus: "draft",
  });
  const collaborationDraftCount =
    draftCollaborations?.count ?? dashboard?.collaborationCount?.draft ?? 0;
  const incomingHref = useParentCounts
    ? "/record-management/userIncoming?view=parent"
    : "/record-management/userIncoming";

  const navigationTabs = useMemo(
    (): INavTabs[] => [
      {
        icon: LayoutGrid,
        label: t("header.navigation.dashboard"),
        href: "/record-management/dashboard",
        isActive: location.pathname.includes("/record-management/dashboard"),
        isPrimary: true,
        // Delegates see only Outgoing, Incoming, Approval — hide Dashboard.
        isVissible: canViewDelegationTab,
      },
      {
        icon: BarChart3,
        label: "Reports",
        href: "/record-management/sector-reports",
        isActive: location.pathname.startsWith(
          "/record-management/sector-reports",
        ),
        isPrimary: false,
        isVissible: false,
      },
     
      {
        icon: Upload,
        label: t("header.navigation.outgoing"),
        href: "/record-management/userRecords",
        isActive:
          location.pathname.startsWith("/record-management/userRecords") &&
          new URLSearchParams(location.search).get("from") !== "collaborations",
        isPrimary: true,
        isVissible: true,
      },
      {
        icon: Download,
        label: t("header.navigation.incoming"),
        href: incomingHref,
        isActive:
          location.pathname.startsWith("/record-management/userIncoming") ||
          location.pathname.startsWith(
            "/record-management/viewIncoming/incoming/",
          ) ||
          location.pathname.startsWith(
            "/record-management/viewIncoming/internal",
          ) ||
          location.pathname.startsWith("/record-management/viewIncoming/cc"),
        isPrimary: true,
        isVissible: true,
        countBadge:
          breakdownCounts.external +
          breakdownCounts.externalSmart +
          breakdownCounts.internal +
          breakdownCounts.ccUnseen +
          breakdownCounts.forYourReference,
        isUrgent: TotalUrgentDraftInternal > 0 || TotalUrgentDraftExternal > 0,
      },
      {
        icon: CheckSquare,
        label: t("header.navigation.approval"),
        href: "/record-management/approval",
        isActive:
          location.pathname.startsWith("/record-management/approval") ||
          location.pathname.startsWith("/record-management/viewApproval") ||
          location.pathname.startsWith(
            "/record-management/viewProcessedApproval",
          ),
        isPrimary: false,
        isVissible: canViewApprovalTab,
        countBadge: breakdownCounts?.approval || 0,
        isUrgent:
          (dashboard?.activeApprovalCount?.myUrgentWorkflowCount || 0) > 0,
      },
      {
        icon: UserCheck,
        label: t("header.navigation.delegation"),
        href: "/record-management/delegation",
        isActive: location.pathname.startsWith("/record-management/delegation"),
        isPrimary: false,
        isVissible: canViewDelegationTab,
      },
      {
        icon: Handshake,
        label: t("header.navigation.collaborations"),
        href: "/record-management/collaborations",
        isActive:
          location.pathname.startsWith("/record-management/collaborations") ||
          new URLSearchParams(location.search).get("from") === "collaborations",
        isPrimary: false,
        isVissible: canViewDelegationTab,
        countBadge: collaborationDraftCount,
      },
      {
        icon: FileText,
        label: t("allRecords.title", "All Records"),
        href: "/record-management/all-records",
        isActive: location.pathname.startsWith(
          "/record-management/all-records",
        ),
        isPrimary: true,
        isVissible: permissionKeys.includes("can:viewAllRecords"),
      },
      {
        icon: Settings,
        label: t("header.navigation.settings"),
        href: "/record-management/uploadTeeterandSignature",
        isActive: location.pathname.startsWith(
          "/record-management/uploadTeeterandSignature",
        ),
        isPrimary: false,
        isVissible: canViewDelegationTab,
      },
    ],
    [
      t,
      location.pathname,
      location.search,
      TotalDraftCC,
      TotalDraftInternal,
      TotalDraftExternal,
      TotalUrgentDraftInternal,
      TotalUrgentDraftExternal,
      canViewApprovalTab,
      canViewDelegationTab,
      useParentCounts,
      incomingHref,
      breakdownCounts.approval,
      breakdownCounts.ccUnseen,
      breakdownCounts.external,
      breakdownCounts.externalSmart,
      breakdownCounts.forYourReference,
      breakdownCounts.internal,
      dashboard?.activeApprovalCount?.myNotUrgentWorkflowsCount,
      dashboard?.activeApprovalCount?.myUrgentWorkflowCount,
      collaborationDraftCount,
      permissionKeys,
    ],
  );

  const recordOfficerNavs = useMemo(
    (): INavTabs[] => [
      {
        icon: LayoutGrid,
        label: t("header.navigation.dashboard"),
        href: "/record-management/dashboard",
        isActive: location.pathname.includes("/dashboard"),
        isVissible: true,
      },
      {
        icon: Upload,
        label: t("header.navigation.outgoing"),
        href: "/record-management/recordOfficer/outgoing",
        isActive:
          location.pathname.startsWith(
            "/record-management/recordOfficer/outgoing",
          ) ||
          location.pathname.includes("/record-management/view/") ||
          location.pathname.includes("/record-management/outgoingview/"),
        isVissible: true,
      },
      {
        icon: Download,
        label: t("header.navigation.incoming"),
        href: "/record-management/recordOfficer/incoming",
        isActive:
          location.pathname.startsWith(
            "/record-management/recordOfficer/incoming",
          ) ||
          location.pathname.includes("/record-management/viewIncoming/") ||
          location.pathname.includes("/record-management/recordViewIncoming/"),
        isVissible: true,
        countBadge: ROTotalDraftIncoming,
      },
      {
        icon: FileText,
        label: t("header.navigation.pending"),
        href: "/record-management/pending",
        isActive:
          location.pathname.startsWith("/record-management/pending") ||
          location.pathname.includes("/record-management/viewPending/"),
        isVissible: true,
        countBadge: ROPending,
        isUrgent: ROPendingUrgent > 0,
      },
      {
        icon: FileText,
        label: t("allRecords.title", "All Records"),
        href: "/record-management/all-records",
        isActive: location.pathname.startsWith(
          "/record-management/all-records",
        ),
        isVissible: permissionKeys.includes("can:viewAllRecords"),
      },
    ],
    [
      t,
      location.pathname,
      ROTotalDraftIncoming,
      ROPending,
      ROPendingUrgent,
      permissionKeys,
    ],
  );

  const activeNavigationTabs = useMemo(() => {
    if (permissionKeys.includes("can:dispatchRecords")) {
      return recordOfficerNavs;
    }
    return navigationTabs.filter((tab) => tab.isVissible);
  }, [permissionKeys, navigationTabs, recordOfficerNavs]);

  // const { user } = useAuth();
  // console.log("User Info:", user);
  // const organizationId =
  //   user?.employee && user.employee.length > 0
  //     ? user.employee[0].unitId
  //     : undefined;

  // const unitId = organizationId;
  return (
    <div className="flex flex-col">
      <Top
        onToggleSidebar={onToggleSidebar}
        showUserManagementShortcut={showUserManagementShortcut}
      />

      {/* Navigation Tabs */}
      {currentPosition ? (
        <div className="fixed top-16 left-0 right-0 z-30 bg-white dark:bg-gray-900 border-b dark:border-gray-800 overflow-hidden pt-1 pb-1 px-2 sm:pt-1.5 sm:pb-1.5 sm:px-4 md:px-8">
          {/* Mobile layout: Simple horizontal scrollable (up to sm) */}
          <div className="sm:hidden">
            <div className="flex items-center overflow-x-auto scrollbar-none">
              {activeNavigationTabs.map((tab, index) => (
                <NavLink
                  key={`${tab.href}-${index}`}
                  to={tab.href || "#"}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-1 px-3 py-2 mr-2 text-xs font-medium transition-colors whitespace-nowrap relative",
                      isActive
                        ? "text-primary-800 dark:text-white border-b-2 border-primary-600 dark:border-primary-400"
                        : "text-gray-700 dark:text-gray-300 hover:text-primary-800 dark:hover:text-white",
                    )
                  }
                >
                  <tab.icon className="h-4 w-4 flex-shrink-0" />
                  <span className="max-w-[80px] truncate">{tab.label}</span>

                  {/* Count Badge - positioned on tab */}
                  {typeof tab?.countBadge === "number" &&
                    tab.countBadge > 0 && (
                      <span className="bg-red-500 text-white text-[10px] font-bold rounded-full px-1.5 py-0.5 ml-1">
                        {tab.countBadge > 99 ? "99+" : tab.countBadge}
                      </span>
                    )}

                  {/* Urgent Bell - positioned on tab */}
                  {typeof tab?.isUrgent === "boolean" && tab.isUrgent && (
                    <span className="relative flex h-3 w-3 ml-1">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                    </span>
                  )}

                  {/* Live indicator for Delegation */}
                  {hasDelegated &&
                    (tab.label?.toLowerCase() === "delegation" ||
                      tab.label?.toLowerCase() === "ዉክልና") && (
                      <span className="absolute -top-1 -right-1 flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                      </span>
                    )}
                </NavLink>
              ))}
            </div>
          </div>

          {/* Desktop layout: All tabs in one row (sm and up) */}
          <div className="hidden sm:flex overflow-x-auto scrollbar-none w-full bg-gray-200 dark:bg-gray-800 rounded-md py-1.5">
            <div className="flex w-full mx-1.5 gap-1.5">
              {activeNavigationTabs.map((tab, index) => (
                <NavLink
                  key={`${tab.href}-${index}`}
                  to={tab.href || "#"}
                  className={() =>
                    cn(
                      "flex items-center justify-center px-2.5 py-2.5 rounded-sm text-sm whitespace-nowrap flex-1 font-Urbanist relative",
                      tab.isActive
                        ? "bg-primary-50 dark:bg-primary-900/40 text-primary-800 dark:text-white font-medium"
                        : "text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700",
                    )
                  }
                >
                  <tab.icon className="h-4 w-4 mr-1.5 flex-shrink-0" />
                  <span className="flex items-center gap-1.5">
                    {tab.label}

                    {/* Count Badge (inline) */}
                    {typeof tab?.countBadge === "number" &&
                      tab.countBadge > 0 && (
                        <span className="bg-red-500 text-white text-xs font-semibold rounded-full px-1.5 py-0.5">
                          {tab.countBadge > 99 ? "99+" : tab.countBadge}
                        </span>
                      )}

                    {/* Urgent Bell (pulsing) */}
                    {typeof tab?.isUrgent === "boolean" && tab.isUrgent && (
                      <span className="relative flex h-4 w-4">
                        {/* Pulse effect */}
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                        {/* Bell icon */}
                        <span className="relative inline-flex items-center justify-center">
                          <BellRing className="h-4 w-4 text-red-500" />
                        </span>
                      </span>
                    )}
                  </span>

                  {/* Live indicator for Delegation */}
                  {hasDelegated &&
                    (tab.label?.toLowerCase() === "delegation" ||
                      tab.label?.toLowerCase() === "ዉክልና") && (
                      <span className="relative -top-0.5 -right-0.5 flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                      </span>
                    )}
                </NavLink>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default Header;
