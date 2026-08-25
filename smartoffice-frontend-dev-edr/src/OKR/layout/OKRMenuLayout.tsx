import { NavLink, useParams } from "react-router-dom";
import { useAuth } from "@/shared/context/AuthContext";
import { useTranslation } from "react-i18next";
import { useState } from "react";
import React from "react";

import { ScrollArea } from "@/shared/common/ui/scroll-area";

// Icons
import {
  ChevronDown,
  ChevronRight,
  Home,
  Calendar,
  Goal,
  ClipboardList,
  Target,
  PenTool,
} from "lucide-react";
import { MenuItem as BaseMenuItem } from "@/layout/AppMenuTabs";
import { getSelectedPositionType } from "@/performance-management/utils/positionTypeUtils";
import { EPositionTypeKey, MeDto } from "@/shared/dto/user/meDto";

// Extended MenuItem interface with position type support
interface MenuItem extends BaseMenuItem {
  positionTypes?: EPositionTypeKey[];
  /** Show when the active position has any of these permission keys */
  requiredAnyPermission?: string[];
}

const OKR_DASHBOARD_PERMISSIONS = [
  "can:view:directorPerformanceDashboard",
  "can:view:teamPerformanceDashboard",
  "can:view:employeePerformanceDashboard",
] as const;

const OKR_ADDITIONAL_TASK_PERMISSIONS = [
  "can:view:additionalTask",
  "can:create:additionalTask",
  "can:update:additionalTask",
  "can:delete:additionalTask",
] as const;

// Sidebar access by position
const OKR_MENU_POSITION_TYPES = {
  planYears: [EPositionTypeKey.DIRECTOR],
  goals: [EPositionTypeKey.DIRECTOR],
  majorTask: [EPositionTypeKey.DIRECTOR],
  detailTask: [EPositionTypeKey.TEAM_LEADER],
  expectations: [EPositionTypeKey.TEAM_LEADER],
  employeeExpectations: [EPositionTypeKey.EMPLOYEE],
  achievements: [EPositionTypeKey.EMPLOYEE, EPositionTypeKey.TEAM_LEADER],
} as const;

interface OKRMenuLayout {
  collapsed?: boolean;
}

const ADMIN_ROLES = new Set(["super_admin", "unit_admin"]);

const getActivePositionPermissions = (
  user: MeDto | null,
  selectedPositionId: string | null,
): string[] => {
  const allPositions =
    user?.employee?.flatMap((emp) => emp.positions ?? []) ?? [];
  const active =
    allPositions.find(
      (p) =>
        p.employeePositionId === selectedPositionId ||
        p.id === selectedPositionId,
    ) ?? allPositions[0];
  return active?.permissions?.map((p) => p.key) ?? [];
};

export const OKRMenuLayout = ({ collapsed = false }: OKRMenuLayout) => {
  const { user, selectedPositionId } = useAuth();
  const userRoles = user?.roles.map((role) => role.key) || [];
  const userPositionType = getSelectedPositionType(user, selectedPositionId);
  const activePermissions = getActivePositionPermissions(
    user,
    selectedPositionId,
  );

  // Debug: log user roles and position type
  console.log("User roles:", userRoles);
  console.log("User position type:", userPositionType);
  console.log("Has empty role:", userRoles.includes(""));

  const { t } = useTranslation();
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  const toggleDropdown = (label: string) => {
    setOpenDropdown((prev) => (prev === label ? null : label));
  };
  const { yearId } = useParams<{ yearId: string }>();

  // Year-independent menu items (always visible)
  const yearIndependentItems: MenuItem[] = [
    {
      label: "Plan Years",
      href: "/objective-management/plan-years",
      icon: <Calendar className="h-4 w-4" />,
      roles: ["super_admin", "unit_admin", ""],
      positionTypes: [...OKR_MENU_POSITION_TYPES.planYears],
      isPrimary: true,
    },
    {
      label: "Signature Settings",
      href: "/objective-management/signature-settings",
      icon: <PenTool className="h-4 w-4" />,
      roles: ["super_admin", "unit_admin"],
      isPrimary: false,
    },
  ];

  const yearDependentItems: MenuItem[] = [
    {
      label: "dashboard",
      href: `/objective-management/${yearId}/dashboard`,
      icon: <Home className="h-4 w-4" />,
      roles: ["super_admin", "unit_admin", ""],
      requiredAnyPermission: [...OKR_DASHBOARD_PERMISSIONS],
      isPrimary: true,
    },
    {
      label: "performanceDashboard",
      href: `/objective-management/${yearId}/dashboard-v2`,
      icon: <Home className="h-4 w-4" />,
      roles: ["super_admin", "unit_admin", ""],
      requiredAnyPermission: [...OKR_DASHBOARD_PERMISSIONS],
      isPrimary: true,
    },
    {
      label: "Goals",
      href: `/objective-management/${yearId}/goals`,
      icon: <Goal className="h-4 w-4" />,
      roles: ["super_admin", "unit_admin", ""],
      positionTypes: [...OKR_MENU_POSITION_TYPES.goals],
      isPrimary: true,
    },
    {
      label: "Major Task",
      href: `/objective-management/${yearId}/Major-Task`,
      icon: <Home className="h-4 w-4" />,
      roles: ["super_admin", "unit_admin", ""],
      positionTypes: [...OKR_MENU_POSITION_TYPES.majorTask],
      isPrimary: true,
    },
    {
      label: "detail_task",
      href: `/objective-management/${yearId}/detail-task`,
      icon: <ClipboardList className="h-4 w-4" />,
      roles: ["super_admin", "unit_admin", ""],
      positionTypes: [...OKR_MENU_POSITION_TYPES.detailTask],
      isPrimary: true,
    },
    {
      label: "expectations",
      href: `/objective-management/${yearId}/expectations`,
      icon: <Calendar className="h-4 w-4" />,
      roles: ["super_admin", "unit_admin", ""],
      positionTypes: [...OKR_MENU_POSITION_TYPES.expectations],
      isPrimary: true,
    },
    {
      label: "employeeExpectations",
      href: `/objective-management/${yearId}/employee-expectations`,
      icon: <Target className="h-4 w-4" />,
      roles: ["super_admin", "unit_admin", ""],
      positionTypes: [...OKR_MENU_POSITION_TYPES.employeeExpectations],
      isPrimary: true,
    },
    {
      label: "achievements",
      href: `/objective-management/${yearId}/achievements`,
      icon: <Target className="h-4 w-4" />,
      roles: ["super_admin", "unit_admin", ""],
      positionTypes: [...OKR_MENU_POSITION_TYPES.achievements],
      isPrimary: true,
    },
    {
      label: "additionalTasks",
      href: `/objective-management/${yearId}/additional-tasks`,
      icon: <ClipboardList className="h-4 w-4" />,
      roles: ["super_admin", "unit_admin", ""],
      requiredAnyPermission: [...OKR_ADDITIONAL_TASK_PERMISSIONS],
      isPrimary: true,
    },
  ];

  const filterByRoles = (items: MenuItem[]) => {
    return items.filter((item) => {
      const permissionSpecified = !!(
        item.requiredAnyPermission && item.requiredAnyPermission.length > 0
      );
      const posSpecified = !!(
        item.positionTypes && item.positionTypes.length > 0
      );

      if (permissionSpecified) {
        const hasPermission = item.requiredAnyPermission!.some((key) =>
          activePermissions.includes(key),
        );
        if (hasPermission) return true;
        if (!posSpecified) return false;
      }

      if (posSpecified) {
        return userPositionType
          ? item.positionTypes!.includes(userPositionType)
          : false;
      }

      const roleSpecified = !!(item.roles && item.roles.length > 0);
      if (!roleSpecified) return true;
      if (item.roles!.some((role) => userRoles.includes(role))) return true;
      if (item.roles!.includes("") && userRoles.length === 0) return true;
      return false;
    });
  };

  // Combine and filter menu items based on whether yearId exists and user roles
  const filteredMenu = yearId
    ? filterByRoles([...yearIndependentItems, ...yearDependentItems])
    : filterByRoles(yearIndependentItems);

  const primaryMenu = filteredMenu.filter((i) => i.isPrimary);
  const secondaryMenu = filteredMenu.filter((i) => !i.isPrimary);
  const renderChildren = (children: MenuItem[]) => {
    return (
      <div className="ml-8 mt-1 space-y-1">
        {children.map((child) => (
          <NavLink
            key={child.href}
            to={child.href!}
            className={({ isActive }) =>
              `block px-3 py-2 text-sm rounded-md transition-colors ${
                isActive
                  ? "bg-green-100 text-green-700"
                  : "text-gray-700 hover:bg-gray-100"
              }`
            }
          >
            {t(`organization.${child.label}`)}
          </NavLink>
        ))}
      </div>
    );
  };

  // ---- MAIN RETURN ----
  return (
    <>
      {/* --------------------- MOBILE TABS --------------------- */}
      <div className="md:hidden fixed top-16 left-0 right-0 z-30 bg-white dark:bg-gray-900 border-b dark:border-gray-800 pt-5 pb-3 px-4 space-y-3">
        {/* Primary row */}
        <div className="flex items-center overflow-x-auto scrollbar-none">
          {primaryMenu.map((item) => (
            <NavLink
              key={item.href}
              to={item.href!}
              className={({ isActive }) =>
                `flex items-center gap-1 px-3 py-2.5 mr-2 text-xs font-medium ${
                  isActive
                    ? "text-[#A043F0] border-b-2 border-[#A043F0]"
                    : "text-slate-700 hover:text-[#A043F0]"
                }`
              }
            >
              {item.icon}
              <span className="max-w-[80px] truncate">
                {t(`organization.${item.label}`)}
              </span>
            </NavLink>
          ))}
        </div>

        {/* Secondary row */}
        {secondaryMenu.length > 0 && (
          <div className="flex items-center overflow-x-auto border-t pt-3">
            {secondaryMenu.map((item) => (
              <NavLink
                key={item.label}
                to={item.href || "#"}
                className="flex items-center gap-1 px-3 py-2.5 mr-2 text-xs font-medium text-slate-700 hover:text-[#A043F0]"
              >
                {item.icon}
                <span className="max-w-[80px] truncate">
                  {t(`organization.${item.label}`)}
                </span>
              </NavLink>
            ))}
          </div>
        )}
      </div>

      {/* --------------------- DESKTOP SIDEBAR --------------------- */}
      <div className="hidden md:flex flex-col h-full">
        <ScrollArea className="flex-1">
          <div className="mt-6 space-y-2 px-3">
            {filteredMenu.map((item) => {
              // ---------- PARENT WITH CHILDREN ----------
              if (item.children && item.children.length > 0) {
                const isOpen = openDropdown === item.label;

                return (
                  <div key={item.label}>
                    {/* Parent row */}
                    <button
                      onClick={() => toggleDropdown(item.label)}
                      className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg transition-all font-semibold text-left ${
                        isOpen
                          ? "bg-green-400 text-gray-900"
                          : "text-white hover:bg-green-700"
                      } ${collapsed ? "justify-center" : ""}`}
                    >
                      <div className={`flex-shrink-0 ${isOpen ? "text-gray-900" : "text-white"}`}>
                        {item.icon}
                      </div>
                      {!collapsed && (
                        <>
                          <span className="text-sm font-semibold">
                            {t(`organization.${item.label}`)}
                          </span>
                          <div className="ml-auto">
                            {isOpen ? (
                              <ChevronDown className="h-4 w-4" />
                            ) : (
                              <ChevronRight className="h-4 w-4" />
                            )}
                          </div>
                        </>
                      )}
                    </button>

                    {/* Children */}
                    {!collapsed && isOpen && renderChildren(item.children)}
                  </div>
                );
              }

              // ---------- REGULAR ITEM ----------
              return (
                <NavLink
                  key={item.href}
                  to={item.href!}
                  className={({ isActive }) =>
                    `flex items-center gap-4 px-4 py-3 rounded-lg transition-all font-semibold ${
                      isActive
                        ? "bg-green-400 text-gray-900"
                        : "text-white hover:bg-green-700"
                    } ${collapsed ? "justify-center" : ""}`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <div className={`flex-shrink-0 ${isActive ? "text-gray-900" : "text-white"}`}>
                        {item.icon}
                      </div>
                      {!collapsed && (
                        <span className="text-sm font-semibold">
                          {t(`organization.${item.label}`)}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
        </ScrollArea>
      </div>
    </>
  );
};
