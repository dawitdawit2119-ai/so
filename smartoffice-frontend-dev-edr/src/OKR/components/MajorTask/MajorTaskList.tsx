import { useState, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { CirclePlus, Filter, RefreshCw, Target } from "lucide-react";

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
import { AdvancedTable } from "@/shared/common/ui/table/AdvancedTable";
import { Badge } from "@/shared/common/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/common/ui/card";
import { Input } from "@/shared/common/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/common/ui/select";

import {
  useMajorTaskMutations,
} from "../../hooks/useMajorTasks";
import { MajorTaskColumnDefn } from "./MajorTaskColumn";
import Loader from "@/record-management/components/Loader/loader";
import { useGoal, useGoals } from "../../hooks/useGoals"; // Updated import
import MajorTaskParticipantList from "./MajorTaskParticipantList";
import {
  getMajorTaskList,
  getMajorTaskListByPlanYear,
  taskParams,
} from "@/OKR/services/majorTaskApi";
import { usePageAccessLog } from "@/OKR/hooks/usePageAccessLog";
import { EPositionTypeKey } from "@/shared/dto/user/meDto";
type MajorTaskListProps = {

  goalId?: string; // optional for page-level filtering
};
export default function MajorTaskList({ goalId }: MajorTaskListProps) {
  const { yearId } = useParams<{ yearId: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();

  usePageAccessLog({
    page: "Major-Task",
    roles: ["super_admin", "unit_admin", ""],
    positionTypes: [EPositionTypeKey.DIRECTOR],
  });
  const [pageIndex, setPageIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedGoalId, setSelectedGoalId] = useState<string>(goalId || "");
  const [participantsModalState, setParticipantsModalState] = useState<{
    isOpen: boolean;
    majorTaskId: string;
    majorTaskName: string;
  }>({
    isOpen: false,
    majorTaskId: "",
    majorTaskName: "",
  });
  const pageSize = 10;

  // Fetch all goals for the dropdown
  const { data: goalsData } = useGoals(yearId!);

  // Fetch selected goal details for header
  const { data: goalData } = useGoal(selectedGoalId!);
const baseParams = useMemo(() => {
  const params: taskParams = {
    skip: pageIndex * pageSize,
    take: pageSize,
    orderBy: "createdAt:DESC",
  };

  return params;
}, [pageIndex, pageSize]);

  const pathGoalId = goalId || selectedGoalId;
  const isGoalDropdownDisabled = !!goalId;

  const {
    data: majorTasksResponse,
    isLoading,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: [
      "majorTasks",
      pathGoalId ? "goal" : "planYear",
      pathGoalId || yearId,
      baseParams,
    ],
    queryFn: () =>
      pathGoalId
        ? getMajorTaskList(pathGoalId, baseParams)
        : getMajorTaskListByPlanYear(yearId!, baseParams),
    enabled: !!yearId,
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  });
  const mutations = useMajorTaskMutations();

  // Extract major tasks from response
  const majorTasks = useMemo(() => {
    return majorTasksResponse?.items ?? [];
  }, [majorTasksResponse]);

  // Get total count for pagination
  const totalCount = useMemo(() => {
    return majorTasksResponse?.count ?? majorTasks.length;
  }, [majorTasksResponse, majorTasks]);
  // Calculate weight statistics - only when goalId is provided
  const weightStats = useMemo(() => {
    if (!goalId || !goalData) return null;

    const totalWeight = goalData?.totalMajorWeight ?? 0;

    const remainingWeight = Math.max(100 - totalWeight, 0);
    const isOverAllocated = totalWeight > 100;

    return {
      totalWeight,
      remainingWeight,
      isOverAllocated,
      allocatedPercentage: (totalWeight / 100) * 100,
      averageWeight:
        majorTasks.length > 0 ? totalWeight / majorTasks.length : 0,
    };
  }, [majorTasks, goalId, goalData]);

  const handlePageChange = (newPage: number) => {
    setPageIndex(newPage);
  };

  const handleDelete = (id: string) => {
    setSelectedId(id);
    setIsDeleteDialogOpen(true);
  };

  const handleManageParticipants = (
    majorTaskId: string,
    majorTaskName: string
  ) => {
    setParticipantsModalState({
      isOpen: true,
      majorTaskId,
      majorTaskName,
    });
  };

  const confirmDelete = () => {
    if (!selectedId) return;

    mutations.delete.mutate(selectedId, {
      onSuccess: () => {
        setIsDeleteDialogOpen(false);
        setSelectedId(null);
        refetch();
      },
    });
  };

 const handleGoalChange = (value: string) => {
  setSelectedGoalId(value);
  setPageIndex(0);
};

const handleClearFilters = () => {
  setSearchTerm("");
  setSelectedGoalId("");
  setPageIndex(0);
};


  // Prepare goals for dropdown
  const goalsList = useMemo(() => {
    if (!goalsData) return [];

    if (Array.isArray(goalsData)) {
      return goalsData;
    }

    // Handle different response structures
    return goalsData?.data?.items || goalsData?.items || [];
  }, [goalsData]);

  const columns = MajorTaskColumnDefn({
    navigate,
    onDelete: handleDelete,
    yearId: yearId,
    onManageParticipants: handleManageParticipants,
  });

  return (
    <div className="flex flex-col h-full w-full p-4 md:p-6 bg-gray-50">
      {/* Header Section */}
   
      <div className="mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-5 h-5 text-primary-600" />
              <h1 className="text-2xl font-bold text-gray-800">
                {t("majorTask.title")}
              </h1>
            </div>
            {goalData && (
              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                <p className="text-sm text-gray-600">
                  {t("majorTask.forGoal")}:
                  <span className="font-medium text-primary-700 ml-1">
                    {goalData.name?.en ||
                      goalData.name?.am ||
                      goalData.name ||
                      "N/A"}
                  </span>
                </p>
                {goalData.weight && (
                  <Badge
                    variant="outline"
                    className="bg-blue-50 text-blue-700 border-blue-200"
                  >
                    {t("majorTask.goalWeight")}: {goalData.weight}%
                  </Badge>
                )}
              </div>
            )}
          </div>
          {!isGoalDropdownDisabled && <Button
            onClick={() => navigate("new")}
            className="flex items-center gap-2 bg-primary hover:bg-primary-700 text-white px-4 py-2 rounded-lg transition-all shadow-sm"
          >
            <CirclePlus className="w-4 h-4" />
            <span>{t("majorTask.createMajorTask")}</span>
          </Button>}
        </div>

        {/* Stats Section - Only show when goalId is provided */}
        {weightStats && (
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
          <Card className="bg-white border">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">
                    {t("majorTask.totalTasks")}
                  </p>
                  <p className="text-2xl font-bold text-gray-800">
                    {totalCount}
                  </p>
                </div>
                <Badge variant="outline" className="bg-green-50 text-primary-700">
                  {t("majorTask.tasks")}
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">
                    {t("majorTask.totalWeight")}
                  </p>
                  <p className="text-2xl font-bold text-gray-800">
                    {weightStats.totalWeight}%
                  </p>
                </div>
                <Badge
                  variant="outline"
                  className={`
                  ${
                    weightStats.isOverAllocated
                      ? "bg-red-50 text-red-700"
                      : "bg-blue-50 text-blue-700"
                  }`}
                >
                  {t("majorTask.weight")}
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">
                    {t("majorTask.remainingWeight")}
                  </p>
                  <p className="text-2xl font-bold text-gray-800">
                    {weightStats.remainingWeight}%
                  </p>
                </div>
                <Badge
                  variant="outline"
                  className={`
                  ${
                    weightStats.remainingWeight === 0
                      ? "bg-green-50 text-primary-700"
                      : "bg-yellow-50 text-yellow-700"
                  }`}
                >
                  {t("majorTask.remaining")}
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">
                    {t("majorTask.averageWeight")}
                  </p>
                  <p className="text-2xl font-bold text-gray-800">
                    {majorTasks.length > 0
                      ? weightStats.averageWeight.toFixed(1)
                      : 0}
                    %
                  </p>
                </div>
                <Badge
                  variant="outline"
                  className="bg-purple-50 text-purple-700"
                >
                  <Target className="w-3 h-3 mr-1" />
                  {t("majorTask.avg", "Avg")}
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>
        )}

        {weightStats && weightStats.isOverAllocated && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-sm text-red-700 flex items-center gap-2">
              ⚠️ {t("majorTask.overAllocatedWarning")}
            </p>
            <p className="text-xs text-red-600 mt-1">
              {t("majorTask.adjustWeights")}
            </p>
          </div>
        )}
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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Goal Filter Dropdown */}
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    {t("majorTask.filterByGoal")}
                  </label>
                  <Select
                    value={selectedGoalId}
                    onValueChange={handleGoalChange}
                    disabled={isGoalDropdownDisabled || !goalsList || goalsList.length === 0}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder={t("majorTask.selectGoal")} />
                    </SelectTrigger>
                    <SelectContent>
                      {goalsList.map((goal: any) => (
                        <SelectItem key={goal.id} value={goal.id}>
                          {goal.name?.en ||
                            goal.name?.am ||
                            goal.name ||
                            t("majorTask.unnamedGoal", "Unnamed Goal")}
                          {goal.weight && ` (${goal.weight}%)`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Search Input */}
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    {t("majorTask.search")}
                  </label>
                  <Input
                    placeholder={t("majorTask.searchPlaceholder")}
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      setPageIndex(0);
                    }}
                    className="w-full"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-2 self-end">
              <Button
                variant="outline"
                onClick={handleClearFilters}
                className="whitespace-nowrap"
                disabled={!searchTerm && !selectedGoalId}
              >
                {t("common.clear")}
              </Button>
              <Button
                variant="outline"
                onClick={() => refetch()}
                disabled={isRefetching}
                className="whitespace-nowrap"
              >
                <RefreshCw
                  className={`w-4 h-4 mr-2 ${
                    isRefetching ? "animate-spin" : ""
                  }`}
                />
                {t("common.refresh")}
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
          ) : majorTasks.length === 0 ? (
            <div className="text-center py-12">
              <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <CirclePlus className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {t("majorTask.noMajorTasksFound")}
              </h3>
              <p className="text-gray-500 mb-6 max-w-md mx-auto">
                {searchTerm || selectedGoalId
                  ? t("majorTask.noResultsWithFilters")
                  : t("majorTask.getStarted")}
              </p>
              {!searchTerm && !selectedGoalId && (
                <Button
                  onClick={() => navigate("new")}
                  className="bg-primary hover:bg-primary-700"
                >
                  <CirclePlus className="w-4 h-4 mr-2" />
                  {t("majorTask.createFirstTask")}
                </Button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <AdvancedTable
                columns={columns}
                data={majorTasks}
                tableName={t("majorTask.title")}
                itemCount={totalCount}
                pageIndex={pageIndex}
                onPageChange={handlePageChange}
                nextFunction={() => handlePageChange(pageIndex + 1)}
                prevFunction={() =>
                  handlePageChange(Math.max(pageIndex - 1, 0))
                }
                refresh={refetch}
                pageSize={pageSize}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("majorTask.confirmDelete")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("majorTask.deleteConfirmation")}
              <br />
              <span className="font-medium text-red-600">
                {t("majorTask.deleteWarning")}
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => {
                setIsDeleteDialogOpen(false);
                setSelectedId(null);
              }}
              disabled={mutations.delete.isPending}
            >
              {t("common.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={mutations.delete.isPending}
              className="bg-red-600 hover:bg-red-700"
            >
              {mutations.delete.isPending ? (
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

      {/* Participants Modal */}
      {participantsModalState.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-7xl max-h-[90vh] overflow-y-auto">
            <MajorTaskParticipantList
              majorTaskId={participantsModalState.majorTaskId}
              onBack={() =>
                setParticipantsModalState({
                  isOpen: false,
                  majorTaskId: "",
                  majorTaskName: "",
                })
              }
            />
          </div>
        </div>
      )}
    </div>
  );
}
