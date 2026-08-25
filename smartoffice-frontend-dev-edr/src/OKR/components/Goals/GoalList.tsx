import { useState, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { CirclePlus, Filter, Printer } from "lucide-react";

import { Button } from "@/shared/common/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/shared/common/ui/alert-dialog";
import { toast } from "sonner";
import { AdvancedTable } from "@/shared/common/ui/table/AdvancedTable";
import { Badge } from "@/shared/common/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/common/ui/select";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/common/ui/card";
import { Input } from "@/shared/common/ui/input";

import {
  useGoals,
  useGoalMutations,
  usePrintMyPlan,
} from "../../hooks/useGoals";
import { GoalColumnDefn } from "./GoalColumn";
import GoalDetail from "./GoalDetail";
import Loader from "@/record-management/components/Loader/loader";
import { usePlanYearById } from "@/performance-management/hooks/usePlanYear";
import { useLocalizedName } from "@/shared/common/localizedName";
import { usePageAccessLog } from "@/OKR/hooks/usePageAccessLog";
import { EPositionTypeKey } from "@/shared/dto/user/meDto";

export default function GoalList() {
  const { yearId } = useParams<{ yearId: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();

  usePageAccessLog({
    page: "Goals",
    roles: ["super_admin", "unit_admin", ""],
    positionTypes: [EPositionTypeKey.DIRECTOR],
  });
  const localizedName = useLocalizedName();
  const [pageIndex, setPageIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [positionFilter, setPositionFilter] = useState<string>("all");
  const [selectedGoal, setSelectedGoal] = useState<any>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const pageSize = 10;

  // Fetch plan year details for header
  const { data: planYearData } = usePlanYearById(yearId || "");

  const baseParams = useMemo(() => {
    const params: Record<string, any> = {
      skip: pageIndex * pageSize,
      take: pageSize,
    };

    // Add filters if specified
    if (searchTerm) {
      params.search = searchTerm;
    }

    if (positionFilter && positionFilter !== "all") {
      params.positionId = positionFilter;
    }

    return params;
  }, [pageIndex, searchTerm, positionFilter]);

  const {
    data: goalsResponse,
    isLoading,
    refetch,
  } = useGoals(yearId!, baseParams);
  const { delete: remove } = useGoalMutations();
  const printMutation = usePrintMyPlan();

  // Extract goals from response
  const goals = useMemo(() => {
    if (!goalsResponse) return [];
    if (Array.isArray(goalsResponse)) return goalsResponse;
    return goalsResponse?.data?.items || goalsResponse?.items || [];
  }, [goalsResponse]);

  // Get total count for pagination
  const totalCount = useMemo(() => {
    if (!goalsResponse) return 0;
    if (Array.isArray(goalsResponse)) return goalsResponse.length;
    return goalsResponse?.count || goalsResponse?.data?.count || goalsResponse?.total || goals.length;
  }, [goalsResponse, goals]);
  // Extract unique positions for filter — store ID for API, label for display
  const positionOptions = useMemo(() => {
    const seen = new Set<string>();
    const result: Array<{ id: string; label: string }> = [];
    goals.forEach((goal: any) => {
      const id = goal.positionId;
      if (id && !seen.has(id)) {
        seen.add(id);
        result.push({ id, label: localizedName(goal?.position?.name) || id });
      }
    });
    return result;
  }, [goals]);

  const handlePageChange = (newPage: number) => {
    setPageIndex(newPage);
  };

  const handleDelete = (id: string) => {
    setSelectedId(id);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (!selectedId) return;

    remove.mutate(selectedId, {
      onSuccess: () => {
        setIsDeleteDialogOpen(false);
        setSelectedId(null);
        refetch();
      },
    });
  };

  // Clear all filters
  const handleClearFilters = () => {
    setSearchTerm("");
    setPositionFilter("all");
    setPageIndex(0);
  };

  // Print functionality
  const handlePrint = () => {
    if (!yearId) {
      toast.error(t("goals.planYearRequired"));
      return;
    }

    printMutation.mutate(yearId, {
      onSuccess: async (response: any) => {
        // Handle presigned URL response
        const presignedUrl = response?.presigned || response?.url;

        if (presignedUrl) {
          try {
            // Fetch the PDF from the presigned URL
            const pdfResponse = await fetch(presignedUrl);
            if (!pdfResponse.ok) {
              throw new Error("Failed to fetch PDF");
            }

            const pdfBlob = await pdfResponse.blob();

            // Create blob URL and trigger download
            const blobUrl = window.URL.createObjectURL(pdfBlob);
            const link = document.createElement("a");
            link.href = blobUrl;
            link.setAttribute(
              "download",
              `goals-plan-${planYearData?.data?.year || "plan"}.pdf`,
            );
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(blobUrl);

            toast.success(t("goals.printSuccess"));
          } catch (error: any) {
            toast.error(error.message || t("goals.printFailed"));
          }
        } else {
          toast.error(t("goals.printFailed"));
        }
      },
    });
  };

  const columns = GoalColumnDefn({
    navigate,
    onDelete: handleDelete,
    yearId: yearId,
    onViewDetails: (goal) => {
      setSelectedGoal(goal);
      setIsDetailOpen(true);
    },
  });

  return (
    <div className="flex flex-col h-full w-full p-4 md:p-6 bg-gray-50">
      {/* Header Section */}
      <div className="mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              {t("goals.title")}
            </h1>
            {planYearData?.data && (
              <p className="text-sm text-gray-600 mt-1">
                {t("goals.planYear")}: {planYearData.data.year}
                {localizedName(planYearData.data.name) && (
                  <span className="ml-2">
                    - {localizedName(planYearData.data.name)}
                  </span>
                )}
              </p>
            )}
          </div>
          <div className="flex items-center gap-3">
            {/* Print Button */}
            <Button
              onClick={handlePrint}
              variant="outline"
              className="flex items-center gap-2 border-gray-300 hover:bg-gray-50"
              disabled={
                isLoading || goals.length === 0 || printMutation.isPending
              }>
              {printMutation.isPending ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-gray-400 border-t-transparent" />
              ) : (
                <Printer className="w-4 h-4" />
              )}
              <span className="hidden sm:inline">
                {printMutation.isPending
                  ? t("common.printing")
                  : t("common.print")}
              </span>
            </Button>

            <Button
              onClick={() => navigate(`new`)}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-all shadow-sm">
              <CirclePlus className="w-4 h-4" />
              <span>{t("goals.createGoal")}</span>
            </Button>
          </div>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <Card className="bg-white border">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">
                    {t("goals.totalGoals")}
                  </p>
                  <p className="text-2xl font-bold text-gray-800">
                    {totalCount}
                  </p>
                </div>
                <Badge variant="outline" className="bg-blue-50 text-blue-700">
                  {t("goals.all")}
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">
                    {t("goals.totalWeight")}
                  </p>
                  <p className="text-2xl font-bold text-gray-800">
                    {goals.reduce(
                      (sum: number, goal: any) => sum + (goal.weight || 0),
                      0,
                    )}
                    %
                  </p>
                </div>
                <Badge
                  variant="outline"
                  className="bg-green-50 text-primary-700">
                  {t("goals.weight")}
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">
                    {t("goals.uniquePositions")}
                  </p>
                  <p className="text-2xl font-bold text-gray-800">
                    {positionOptions.length}
                  </p>
                </div>
                <Badge
                  variant="outline"
                  className="bg-purple-50 text-purple-700">
                  {t("goals.positions")}
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Filters Section */}
      <Card className="mb-6 border">
        <CardHeader className="py-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Filter className="w-4 h-4" />
            {t("common.filters")}
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder={t("goals.searchPlaceholder")}
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPageIndex(0);
                }}
                className="w-full"
              />
            </div>

            <Select
              value={positionFilter}
              onValueChange={(value) => {
                setPositionFilter(value);
                setPageIndex(0);
              }}>
              <SelectTrigger className="w-full sm:w-[200px]">
                <SelectValue placeholder={t("goals.filterByPosition")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("goals.allPositions")}</SelectItem>
                {positionOptions.map((option) => (
                  <SelectItem key={option.id} value={option.id}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={handleClearFilters}
                className="whitespace-nowrap">
                {t("common.clear")}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Content Section */}
      <Card className="flex-1 border">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex justify-center items-center h-48">
              <Loader />
            </div>
          ) : goals.length === 0 ? (
            <div className="text-center py-12">
              <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <CirclePlus className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {t("goals.noGoalsFound")}
              </h3>
              <p className="text-gray-500 mb-6 max-w-md mx-auto">
                {searchTerm || positionFilter !== "all"
                  ? t("goals.noResultsWithFilters")
                  : t("goals.getStarted")}
              </p>
              {!searchTerm && positionFilter === "all" && (
                <Button
                  onClick={() => navigate(`new`)}
                  className="bg-blue-600 hover:bg-blue-700">
                  <CirclePlus className="w-4 h-4 mr-2" />
                  {t("goals.createFirstGoal")}
                </Button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              {/* Print button above the table */}

              <AdvancedTable
                columns={columns}
                data={goals}
                tableName={t("goals.title")}
                itemCount={totalCount}
                pageIndex={pageIndex}
                onPageChange={handlePageChange}
                nextFunction={() => handlePageChange(pageIndex + 1)}
                prevFunction={() =>
                  handlePageChange(Math.max(pageIndex - 1, 0))
                }
                pageSize={pageSize}
                hideToolbarFilter={true}
                refresh={refetch}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Goal Detail Modal */}
      {selectedGoal && (
        <GoalDetail
          goal={selectedGoal}
          isOpen={isDetailOpen}
          onClose={() => {
            setIsDetailOpen(false);
            setSelectedGoal(null);
          }}
          onEdit={() => {
            setIsDetailOpen(false);
            navigate(
              `/objective-management/${yearId}/goals/${selectedGoal.id}/edit`,
            );
            setSelectedGoal(null);
          }}
          onDelete={() => {
            setIsDetailOpen(false);
            handleDelete(selectedGoal.id);
            setSelectedGoal(null);
          }}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("goals.confirmDelete")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("goals.deleteConfirmation")}
              <br />
              <span className="font-medium text-red-600">
                {t("goals.deleteWarning")}
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => {
                setIsDeleteDialogOpen(false);
                setSelectedId(null);
              }}
              disabled={remove.isPending}>
              {t("common.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={remove.isPending}
              className="bg-red-600 hover:bg-red-700">
              {remove.isPending ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent mr-2" />
                  {t("common.deleting")}
                </>
              ) : (
                t("common.delete")
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
