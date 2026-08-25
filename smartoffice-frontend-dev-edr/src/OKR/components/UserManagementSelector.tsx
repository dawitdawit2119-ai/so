import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Search, Building, Users, Briefcase, Check, X } from "lucide-react";

import { Input } from "@/shared/common/ui/input";
import { Button } from "@/shared/common/ui/button";
import { Badge } from "@/shared/common/ui/badge";
import { Skeleton } from "@/shared/common/ui/skeleton";
import { ScrollArea } from "@/shared/common/ui/scroll-area";
import { useLocalizedName } from "@/shared/common/localizedName";
import { useAuth } from "@/shared/context/AuthContext";

// Import hooks from user management
import { useOrganizationsData } from "@/user-management/userManagement/hooks/useOrganizationsData";
import { useUnitsData } from "@/user-management/userManagement/hooks/useUnitsData";
import { useDepartmentsData } from "@/user-management/userManagement/hooks/useDepartmentsData";

interface UserManagementSelectorProps {
  selectedDepartments: string[];
  onDepartmentSelect: (departments: string[]) => void;
  onOrganizationChange?: (organizationId: string) => void;
  onUnitChange?: (unitId: string) => void;
  onDepartmentChange?: (departmentId: string) => void;
}

export const UserManagementSelector = ({
  selectedDepartments,
  onDepartmentSelect,
  onOrganizationChange,
  onUnitChange,
  onDepartmentChange,
}: UserManagementSelectorProps) => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const localizedName = useLocalizedName();

  const [selectedOrgId, setSelectedOrgId] = useState<string>("");
  const [selectedUnitId, setSelectedUnitId] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");

  // Get organization ID from user context
  const organizationId =
    user?.employee && user.employee.length > 0
      ? user.employee[0].organizationId
      : undefined;

  // Data hooks
  const { organizations, isLoading: orgsLoading } = useOrganizationsData({
    currentOrgId: organizationId,
  });

  const { units, isLoading: unitsLoading } = useUnitsData(selectedOrgId, {
    take: 100,
    skip: 0,
  });

  const {
    departments,
    positions,
    isLoading: deptsLoading,
  } = useDepartmentsData(selectedUnitId);

  // Auto-select organization if only one available
  useEffect(() => {
    if (organizations && organizations.length === 1 && !selectedOrgId) {
      const orgId = organizations[0].id;
      setSelectedOrgId(orgId);
      onOrganizationChange?.(orgId);
    }
  }, [organizations, selectedOrgId, onOrganizationChange]);

  const handleOrganizationSelect = (orgId: string) => {
    setSelectedOrgId(orgId);
    setSelectedUnitId("");
    onOrganizationChange?.(orgId);
    onUnitChange?.("");
  };

  const handleUnitSelect = (unitId: string) => {
    setSelectedUnitId(unitId);
    onUnitChange?.(unitId);
  };

  const handleDepartmentToggle = (
    departmentId: string,
    departmentName: string
  ) => {
    const isSelected = selectedDepartments.includes(departmentId);
    let newSelection: string[];

    if (isSelected) {
      newSelection = selectedDepartments.filter((id) => id !== departmentId);
    } else {
      newSelection = [...selectedDepartments, departmentId];
    }

    onDepartmentSelect(newSelection);
    onDepartmentChange?.(departmentId);
  };

  const handleRemoveDepartment = (departmentId: string) => {
    const newSelection = selectedDepartments.filter(
      (id) => id !== departmentId
    );
    onDepartmentSelect(newSelection);
  };

  // Get department name by ID
  const getDepartmentName = (departmentId: string) => {
    const findDepartment = (positions: any[]): any => {
      for (const position of positions) {
        if (position.id === departmentId) {
          return position;
        }
        if (position.subPositions && position.subPositions.length > 0) {
          const found = findDepartment(position.subPositions);
          if (found) return found;
        }
      }
      return null;
    };

    const department = findDepartment(positions);
    return department ? localizedName(department.name) : departmentId;
  };

  // Recursive function to render department hierarchy
  const renderDepartment = (position: any, level: number = 0) => {
    const isSelected = selectedDepartments.includes(position.id);
    const hasSubPositions =
      position.subPositions && position.subPositions.length > 0;

    // Filter based on search query
    const matchesSearch =
      !searchQuery ||
      localizedName(position.name)
        .toLowerCase()
        .includes(searchQuery.toLowerCase());

    if (!matchesSearch && !hasSubPositions) return null;

    return (
      <div key={position.id} className="space-y-1">
        <div
          className={`flex items-center gap-2 p-2 rounded-lg border transition-colors cursor-pointer ${
            isSelected
              ? "bg-purple-50 border-purple-500 text-purple-700"
              : "bg-white border-gray-200 hover:bg-gray-50"
          }`}
          style={{ marginLeft: `${level * 16}px` }}
          onClick={() =>
            handleDepartmentToggle(position.id, localizedName(position.name))
          }
        >
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <Briefcase className="h-4 w-4 flex-shrink-0" />
            <span className="font-medium truncate">
              {localizedName(position.name)}
            </span>
          </div>

          {hasSubPositions && (
            <span className="text-xs text-gray-500 px-2 flex-shrink-0">
              {position.subPositions.length}
            </span>
          )}

          {isSelected && (
            <Check className="h-4 w-4 text-purple-600 flex-shrink-0" />
          )}
        </div>

        {/* Render sub-positions recursively */}
        {hasSubPositions && (
          <div className="space-y-1">
            {position.subPositions.map((subPosition: any) =>
              renderDepartment(subPosition, level + 1)
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Selected Departments Display */}
      {selectedDepartments.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-gray-700">
            {t("detailTask.selectedDepartments", "Selected Departments")} (
            {selectedDepartments.length})
          </h4>
          <div className="flex flex-wrap gap-2">
            {selectedDepartments.map((deptId) => (
              <Badge
                key={deptId}
                variant="secondary"
                className="bg-purple-100 text-purple-800 hover:bg-purple-200"
              >
                {getDepartmentName(deptId)}
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-4 w-4 p-0 ml-1 hover:bg-purple-300"
                  onClick={() => handleRemoveDepartment(deptId)}
                >
                  <X className="h-3 w-3" />
                </Button>
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Organization Selection */}
      <div className="space-y-2">
        <h4 className="text-sm font-medium text-gray-700">
          {t("organization.organizations", "Organizations")}
        </h4>
        {orgsLoading ? (
          <Skeleton className="h-10 w-full" />
        ) : (
          <div className="space-y-1">
            {organizations?.map((org: any) => (
              <button
                key={org.id}
                onClick={() => handleOrganizationSelect(org.id)}
                className={`w-full text-left p-2 rounded-lg border transition-colors ${
                  selectedOrgId === org.id
                    ? "bg-blue-50 border-blue-500 text-blue-700"
                    : "bg-white border-gray-200 hover:bg-gray-50"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Building className="h-4 w-4" />
                  <span className="font-medium">{localizedName(org.name)}</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Unit Selection */}
      {selectedOrgId && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-gray-700">
            {t("contentManagement.Units", "Units")}
          </h4>
          {unitsLoading ? (
            <Skeleton className="h-10 w-full" />
          ) : (
            <div className="space-y-1">
              {units?.map((unit: any) => (
                <button
                  key={unit.id}
                  onClick={() => handleUnitSelect(unit.id)}
                  className={`w-full text-left p-2 rounded-lg border transition-colors ${
                    selectedUnitId === unit.id
                      ? "bg-green-50 border-green-500 text-primary-700"
                      : "bg-white border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    <span className="font-medium">
                      {localizedName(unit.name)}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Department Selection */}
      {selectedUnitId && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-gray-700">
            {t("userIncoming.Departments", "Departments")}
          </h4>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
            <Input
              placeholder={t(
                "search.searchDepartments",
                "Search departments..."
              )}
              className="pl-8"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {deptsLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : (
            <ScrollArea className="h-64 w-full">
              <div className="space-y-1 pr-4">
                {positions?.length > 0 ? (
                  positions.map((position: any) => renderDepartment(position))
                ) : (
                  <div className="text-center py-4 text-gray-500">
                    {t("detailTask.noDepartmentsFound", "No departments found")}
                  </div>
                )}
              </div>
            </ScrollArea>
          )}
        </div>
      )}

      {/* Instructions */}
      <div className="text-xs text-gray-500 bg-gray-50 p-3 rounded-lg">
        <p>
          {t(
            "detailTask.selectionInstructions",
            "Select an organization and unit first, then choose departments to assign this task to. You can select multiple departments."
          )}
        </p>
      </div>
    </div>
  );
};
