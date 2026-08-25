import { useEffect, useState, useMemo } from "react";
import { Button } from "@/shared/common/ui/button";
import { AdvancedTable } from "@/shared/common/ui/table/AdvancedTable";

import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/common/ui/card";
import { usePositionTypes } from "@/user-management/hooks/usePositionTypes";
import { createPositionTypeColumns } from "./PositionTypeColumnDefn";
import { positionTypeService } from "@/user-management/services/api/positionTypesService";
import { t } from "i18next";
import { useUnit } from "@/user-management/hooks/useUnit";
import { useAuth } from "@/shared/context/AuthContext";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/common/ui/select";
import { UnitDto } from "@/user-management/dto/unit/unitDto";
import { usePositionTypeConfiguration } from "@/user-management/hooks/usePostionType";

export default function PositionManagement() {
  const [pageIndex, setPageIndex] = useState(0);
  const pageSize = 10;
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState("");
  const { createConfiguration } = usePositionTypeConfiguration();

  const { user } = useAuth();

  const { getAccessibleList } = useUnit();

  const organizationId = user?.employee?.[0]?.organizationId;

  const { data: unitsResponse } = getAccessibleList(organizationId ?? "", {
    take: 300,
    skip: 0,
  });

  // Add state for selected unitId
  // Default: if super_admin => "All", otherwise wait for units
  const [selectedUnitId, setSelectedUnitId] = useState<string>("All");

  useEffect(() => {
    // If there’s no selectedUnitId yet, default to first unit (if any), otherwise keep "All"
    if (!selectedUnitId) {
      if (unitsResponse?.data?.items?.length) {
        setSelectedUnitId(unitsResponse.data.items[0].id);
      } else {
        setSelectedUnitId("All");
      }
    }
  }, [unitsResponse, selectedUnitId]);

  // Reset to first page whenever the search term or unit changes so users
  // land on the first page of matches instead of an empty later page.
  useEffect(() => {
    setPageIndex(0);
  }, [searchTerm, selectedUnitId]);

  const handlePageChange = (newPage: number) => {
    setPageIndex(newPage);
  };
  const {
    positionTypeResponse,
    isLoading,
    positionTypeByUnitId,
    refetch,
    refetchPosition,
  } = usePositionTypes({
    params: {
      take: 1000,
      skip: 0,
      orderBy: "updatedAt:DESC",
    },
    unitId: selectedUnitId === "All" ? undefined : selectedUnitId,
  });

  // Fetch position types without unitId for migration options
  const {
    positionTypeResponse: globalPositionTypes,
    refetch: refetchGlobalPositionTypes,
  } = usePositionTypes({
    params: {
      take: 1000, // Get all global position types
      skip: 0,
      orderBy: "updatedAt:DESC",
    },
    unitId: undefined, // Explicitly fetch position types without unitId
  });

  // Create a combined refetch function for the onDelete callback
  const handlePositionTypeDeleted = async () => {
    await Promise.all([
      selectedUnitId === "All" ? refetch() : refetchPosition(),
      refetchGlobalPositionTypes(),
    ]);
  };
  const handleToggle = async (
    positionTypeId: string,
    checked: boolean,
    field: "canReceiveRecord" | "canAssignRecord" | "canCreateBankRecord",
  ) => {
    if (!selectedUnitId || selectedUnitId === "All") return;

    await createConfiguration({
      positionTypeId,
      timeframe: "yearly",
      organizationId: organizationId!,
      canReceiveRecord: field === "canReceiveRecord" ? checked : false,
      canAssignRecord: field === "canAssignRecord" ? checked : false,
      canCreateBankRecord: field === "canCreateBankRecord" ? checked : false,
    });

    await handlePositionTypeDeleted();
  };

  // Create columns with positionTypeResponse
  const columns = useMemo(
    () =>
      createPositionTypeColumns(
        selectedUnitId === "All" ? positionTypeResponse : positionTypeByUnitId,
        globalPositionTypes,
        handlePositionTypeDeleted,
        handlePositionTypeDeleted,
        handleToggle, // ← pass toggle handler
        selectedUnitId === "All", // ← isGlobal: hide toggle when "All"
      ),
    [
      selectedUnitId,
      positionTypeResponse,
      positionTypeByUnitId,
      globalPositionTypes,
    ],
  );
  const allItems = useMemo(
    () =>
      (selectedUnitId === "All"
        ? positionTypeResponse?.items
        : positionTypeByUnitId?.items) || [],
    [selectedUnitId, positionTypeResponse?.items, positionTypeByUnitId?.items],
  );

  const filteredItems = useMemo(() => {
    const trimmed = searchTerm.trim().toLowerCase();
    if (!trimmed) return allItems;
    return allItems.filter((item: any) => {
      const en = (item?.name?.en || "").toLowerCase();
      const am = (item?.name?.am || "").toLowerCase();
      const key = (item?.key || "").toLowerCase();
      return (
        en.includes(trimmed) || am.includes(trimmed) || key.includes(trimmed)
      );
    });
  }, [allItems, searchTerm]);

  const paginatedItems = useMemo(() => {
    const start = pageIndex * pageSize;
    return filteredItems.slice(start, start + pageSize);
  }, [filteredItems, pageIndex, pageSize]);

  if (isLoading) {
    return <div>{t("contentManagement.addUser")}</div>;
  }

  const exportTypes = () => {
    setIsExporting(true);
    positionTypeService
      .getAll({
        take: 3000,
      })
      .then((allPositionKeys) => {
        // Get the position type keys
        const positionTypeKeys = allPositionKeys.data?.items?.map((p) => p.key);

        if (positionTypeKeys && positionTypeKeys.length > 0) {
          // Convert the array of keys into a string, with each key on a new line
          const fileContent = positionTypeKeys.join("\n");

          // Create a Blob from the string content
          const blob = new Blob([fileContent], { type: "text/plain" });

          // Create a link element to trigger the download
          const link = document.createElement("a");

          // Create an object URL for the Blob
          link.href = URL.createObjectURL(blob);

          // Set the download attribute with a file name
          link.download = "position_keys.txt";

          // Programmatically trigger a click on the link to start the download
          link.click();

          // Clean up by revoking the object URL
          URL.revokeObjectURL(link.href);
        } else {
          console.error("No position type keys found.");
        }
        setIsExporting(false);
      });
  };

  return (
    <div className="p-6 space-y-6">
      <Card className="col-span-2 shadow-none border-none bg-transparent px-0">
        <CardHeader className="flex flex-row justify-between items-center px-0">
          <CardTitle className="text-xl font-semibold ">
            {t("contentManagement.permissionType")}
          </CardTitle>
          <Button onClick={exportTypes}>
            {isExporting
              ? t("contentManagement.exporting")
              : t("contentManagement.exportTypes")}
          </Button>
        </CardHeader>
        {unitsResponse?.data?.items?.length > 0 && (
          <div className="mb-4 w-1/2">
            <label className="block text-sm font-medium text-gray-700">
              Select Unit
            </label>
            <Select
              value={selectedUnitId}
              onValueChange={(value) => setSelectedUnitId(value)}
            >
              <SelectTrigger className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm [&>span]:truncate">
                <SelectValue placeholder="Select a Unit" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem key="all" value="All">
                  All
                </SelectItem>
                {unitsResponse?.data.items.map((unit: UnitDto) => (
                  <SelectItem key={unit.id} value={unit.id}>
                    <span className="block truncate max-w-70">
                      {unit.name.en || unit.name.am}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
        <CardContent className="px-0">
          <AdvancedTable
            columns={columns}
            data={paginatedItems}
            tableName="Positions"
            toolBarPosition="right"
            itemCount={filteredItems.length}
            onGlobalFilterChange={setSearchTerm}
            extraToolbar={
              <Link to="/user-management/position-management/new">
                <Button className="px-5 py-2 rounded-md text-sm font-medium shadow-md">
                  <Plus className="w-4 h-4 mr-2" />
                  {t("contentManagement.newPermission")}
                </Button>
              </Link>
            }
            pageIndex={pageIndex}
            onPageChange={handlePageChange}
            nextFunction={() => handlePageChange(pageIndex + 1)}
            prevFunction={() => handlePageChange(Math.max(pageIndex - 1, 0))}
          />
        </CardContent>
      </Card>
    </div>
  );
}
