import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Edit, Trash2, Search, Filter, MoreVertical, Eye, ChevronLeft, ChevronRight } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/common/ui/table";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/common/ui/card";
import { Button } from "@/shared/common/ui/button";
import { Input } from "@/shared/common/ui/input";
import { Badge } from "@/shared/common/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/common/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/common/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/shared/common/ui/alert-dialog";
import { Skeleton } from "@/shared/common/ui/skeleton";
import {
  useDetailTasks,
  useDetailTasksByMajorTask,
  useDetailTasksByPlanYear,
  useDeleteDetailTask,
} from "../../hooks/useDetailTasks";
import { DetailTask } from "../../services/api/detailTaskService";
import { useAuth } from "@/shared/context/AuthContext";
import { getSelectedPositionType } from "@/performance-management/utils/positionTypeUtils";
import { EPositionTypeKey } from "@/shared/dto/user/meDto";

// Helper function to get localized name
const getLocalizedName = (
  name: { am: string; en: string } | undefined,
  language: string = "en",
) => {
  if (!name) return "";
  return language === "am" ? name.am : name.en;
};

interface DetailTaskTableProps {
  yearId?: string;
  majorTaskId?: string;
  onEdit: (task: DetailTask) => void;
}

export const DetailTaskTable = ({
  yearId,
  majorTaskId,
  onEdit,
}: DetailTaskTableProps) => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { user, selectedPositionId, loading: authLoading } = useAuth();
  const { yearId: paramYearId } = useParams<{ yearId: string }>();
  const [searchQuery, setSearchQuery] = useState("");
  const [pageIndex, setPageIndex] = useState(0);
  const pageSize = 10;
  const currentLanguage = i18n.language;

  const pagination = useMemo(
    () => ({ skip: pageIndex * pageSize, take: pageSize }),
    [pageIndex],
  );

  // Use the globally-selected position as participantId (falls back to first position)
  const participantId =
    selectedPositionId ||
    user?.employee?.[0]?.positions?.[0]?.employeePositionId;

  // Team-leaders and directors are typically the *creators* of detail tasks,
  // not the participants — so filtering by their own position would always
  // come back empty. For these roles we want the unfiltered list of detail
  // tasks for the plan year. Employees keep the participant filter so they
  // only see what's assigned to them.
  const positionType = getSelectedPositionType(user, selectedPositionId);
  const isCreatorRole =
    positionType === EPositionTypeKey.TEAM_LEADER ||
    positionType === EPositionTypeKey.DIRECTOR;
  const queryParticipantId = isCreatorRole ? undefined : participantId;

  // Use hooks unconditionally, but enable/disable based on parameters.
  // For team-leader / director, the query needs to fire even without a
  // participant filter; pass `unscoped: true` so the hook isn't gated on
  // participantId being truthy.
  const majorTaskQuery = useDetailTasksByMajorTask(
    majorTaskId || "",
    queryParticipantId,
    { unscoped: isCreatorRole, ...pagination },
  );
  const planYearQuery = useDetailTasksByPlanYear(
    yearId || "",
    queryParticipantId,
    { unscoped: isCreatorRole, ...pagination },
  );
  const fallbackQuery = useDetailTasks();

  // Select the appropriate query result based on priority
  const { data: detailTasksResponse, isLoading } = majorTaskId
    ? majorTaskQuery
    : yearId
      ? planYearQuery
      : fallbackQuery;

  const deleteTaskMutation = useDeleteDetailTask();

  // Handle different response formats - the API returns {count, items}
  const tasks = detailTasksResponse?.items || [];
  const totalCount = detailTasksResponse?.count ?? 0;
  const totalPages = Math.ceil(totalCount / pageSize);
  const startItem = totalCount === 0 ? 0 : pageIndex * pageSize + 1;
  const endItem = Math.min((pageIndex + 1) * pageSize, totalCount);

  // Show loading if auth is still loading or if data is loading
  const isLoadingData = authLoading || isLoading;

  const handleDelete = async (taskId: string) => {
    try {
      await deleteTaskMutation.mutateAsync(taskId);
    } catch (error) {
      // Error handling is done in the hook
      console.error("Delete failed:", error);
    }
  };

  const handleView = (task: DetailTask) => {
    const currentYearId = yearId || paramYearId;
    navigate(
      `/objective-management/${currentYearId}/detail-task/${task.id}/view`,
    );
  };

  // Filter tasks based on search query
  const filteredTasks = (tasks || [])
    .filter((task: DetailTask) => task && task.name) // Filter out tasks without name
    .filter(
      (task: DetailTask) =>
        getLocalizedName(task.name, currentLanguage)
          .toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        getLocalizedName(task.description, currentLanguage)
          .toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        (task.majorTask &&
          getLocalizedName(task.majorTask.name, currentLanguage)
            .toLowerCase()
            .includes(searchQuery.toLowerCase())) ||
        (task.majorTask?.goal &&
          getLocalizedName(task.majorTask.goal.name, currentLanguage)
            .toLowerCase()
            .includes(searchQuery.toLowerCase())),
    );

  const renderTaskActions = (task: DetailTask) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
          <MoreVertical className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => handleView(task)}>
          <Eye className="h-4 w-4 mr-2" />
          {t("common.view", "View")}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onEdit(task)}>
          <Edit className="h-4 w-4 mr-2" />
          {t("common.edit", "Edit")}
        </DropdownMenuItem>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <DropdownMenuItem
              className="text-red-600 focus:text-red-600"
              onSelect={(e) => e.preventDefault()}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              {t("common.delete", "Delete")}
            </DropdownMenuItem>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {t("detailTask.confirmDelete", "Delete Task")}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {t(
                  "detailTask.deleteConfirmation",
                  "Are you sure you want to delete this task? This action cannot be undone.",
                )}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t("common.cancel", "Cancel")}</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => handleDelete(task.id)}
                disabled={deleteTaskMutation.isPending}
                className="bg-red-600 hover:bg-red-700"
              >
                {deleteTaskMutation.isPending
                  ? t("common.deleting", "Deleting...")
                  : t("common.delete", "Delete")}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  if (isLoadingData) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{t("detailTask.detailTasks", "Detail Tasks")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <CardHeader className="space-y-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <CardTitle className="text-lg sm:text-xl">
            {t("detailTask.detailTasks", "Detail Tasks")}
          </CardTitle>
          <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center lg:w-auto">
            <div className="relative w-full sm:min-w-[220px] sm:flex-1 lg:w-64 lg:flex-none">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-500" />
              <Input
                placeholder={t("detailTask.searchTasks", "Search tasks...")}
                className="pl-10 w-full"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPageIndex(0);
                }}
              />
            </div>
            <Button
              variant="outline"
              className="flex w-full items-center justify-center gap-2 sm:w-auto"
            >
              <Filter className="h-4 w-4" />
              {t("common.filter", "Filter")}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="px-3 sm:px-6">
        {filteredTasks.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-500 mb-4">
              {searchQuery
                ? t(
                    "detailTask.noSearchResults",
                    "No tasks match your search criteria",
                  )
                : t("detailTask.noTasks", "No detail tasks found")}
            </div>
            {!searchQuery && (
              <p className="text-sm text-gray-400">
                {t(
                  "detailTask.createFirstTask",
                  "Create your first detail task to get started",
                )}
              </p>
            )}
          </div>
        ) : (
          <>
            <div className="space-y-3 md:hidden">
              {filteredTasks.map((task: DetailTask) => (
                <div
                  key={task.id}
                  className="rounded-lg border bg-white p-4 shadow-sm dark:bg-gray-900"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-gray-900 break-words [overflow-wrap:anywhere] dark:text-white">
                        {getLocalizedName(task.name, currentLanguage)}
                      </p>
                      {task.description && (
                        <p className="mt-1 text-sm text-gray-500 break-words [overflow-wrap:anywhere]">
                          {getLocalizedName(task.description, currentLanguage)}
                        </p>
                      )}
                    </div>
                    {renderTaskActions(task)}
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                        {t("detailTask.majorTask", "Major Task")}
                      </p>
                      <p className="mt-1 font-medium text-gray-700 break-words [overflow-wrap:anywhere] dark:text-gray-200">
                        {task.majorTask
                          ? getLocalizedName(task.majorTask.name, currentLanguage)
                          : t("common.notAvailable", "Not Available")}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                        {t("goals.title", "Goal")}
                      </p>
                      <p className="mt-1 font-medium text-blue-700 break-words [overflow-wrap:anywhere]">
                        {task.majorTask?.goal
                          ? getLocalizedName(
                              task.majorTask.goal.name,
                              currentLanguage,
                            )
                          : t("common.notAvailable", "Not Available")}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                        {t("detailTask.weight", "Weight (%)")}
                      </p>
                      <p className="mt-1 font-semibold text-primary-600">
                        {task.weight}%
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                        {t("detailTask.weightFromPlanYear", "Plan Year Weight (%)")}
                      </p>
                      <p className="mt-1 font-semibold text-purple-600">
                        {task.weightFromPlanYear ?? 0}%
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                        {t("detailTask.measuredBy", "Measured By")}
                      </p>
                      <Badge variant="outline" className="mt-1 capitalize">
                        {task.measuredBy
                          ? t(
                              `okrReport.${task.measuredBy === "number" ? "Number" : task.measuredBy === "days" ? "Daily" : task.measuredBy}`,
                              task.measuredBy,
                            )
                          : t("common.notAvailable", "Not Available")}
                      </Badge>
                    </div>
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                        {t("common.createdAt", "Created")}
                      </p>
                      <p className="mt-1 text-gray-500">
                        {new Date(task.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="hidden md:block rounded-md border overflow-x-auto">
              <Table className="min-w-[960px] w-full table-fixed">
              <colgroup>
                <col className="w-[24%]" />
                <col className="w-[16%]" />
                <col className="w-[20%]" />
                <col className="w-[9%]" />
                <col className="w-[11%]" />
                <col className="w-[10%]" />
                <col className="w-[10%]" />
                <col className="w-[4%]" />
              </colgroup>
              <TableHeader>
                <TableRow>
                  <TableHead className="align-top text-left whitespace-normal">
                    {t("detailTask.name", "Task Name")}
                  </TableHead>
                  <TableHead className="align-top text-left whitespace-normal">
                    {t("detailTask.majorTask", "Major Task")}
                  </TableHead>
                  <TableHead className="align-top text-left whitespace-normal">
                    {t("goals.title", "Goal")}
                  </TableHead>
                  <TableHead className="align-top text-left whitespace-normal">
                    {t("detailTask.weight", "Weight (%)")}
                  </TableHead>
                  <TableHead className="align-top text-left whitespace-normal">
                    {t("detailTask.weightFromPlanYear", "Plan Year Weight (%)")}
                  </TableHead>
                  <TableHead className="align-top text-left whitespace-normal">
                    {t("detailTask.measuredBy", "Measured By")}
                  </TableHead>
                  <TableHead className="align-top text-left whitespace-normal">
                    {t("common.createdAt", "Created")}
                  </TableHead>
                  <TableHead className="align-top text-left whitespace-nowrap">
                    {t("common.actions", "Actions")}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTasks.map((task: DetailTask) => (
                  <TableRow key={task.id}>
                    <TableCell className="align-top text-left whitespace-normal break-words overflow-hidden">
                      <div className="min-w-0">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div className="font-medium text-gray-900 break-words [overflow-wrap:anywhere] cursor-help">
                              {getLocalizedName(task.name, currentLanguage)}
                            </div>
                          </TooltipTrigger>
                          <TooltipContent className="max-w-md break-words">
                            <p>
                              {getLocalizedName(task.name, currentLanguage)}
                            </p>
                          </TooltipContent>
                        </Tooltip>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div className="text-sm text-gray-500 break-words [overflow-wrap:anywhere] cursor-help">
                              {getLocalizedName(
                                task.description,
                                currentLanguage,
                              )}
                            </div>
                          </TooltipTrigger>
                          <TooltipContent className="max-w-md break-words">
                            <p>
                              {getLocalizedName(
                                task.description,
                                currentLanguage,
                              )}
                            </p>
                          </TooltipContent>
                        </Tooltip>
                      </div>
                    </TableCell>
                    <TableCell className="align-top text-left whitespace-normal break-words overflow-hidden">
                      <div className="min-w-0">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="text-sm font-medium text-gray-700 block break-words [overflow-wrap:anywhere] cursor-help">
                              {task.majorTask
                                ? getLocalizedName(
                                    task.majorTask.name,
                                    currentLanguage,
                                  )
                                : t("common.notAvailable", "Not Available")}
                            </span>
                          </TooltipTrigger>
                          <TooltipContent className="max-w-md break-words">
                            <p>
                              {task.majorTask
                                ? getLocalizedName(
                                    task.majorTask.name,
                                    currentLanguage,
                                  )
                                : t("common.notAvailable", "Not Available")}
                            </p>
                          </TooltipContent>
                        </Tooltip>
                      </div>
                    </TableCell>
                    <TableCell className="align-top text-left whitespace-normal break-words overflow-hidden">
                      <div className="min-w-0">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="text-sm font-medium text-blue-700 block break-words [overflow-wrap:anywhere] cursor-help">
                              {task.majorTask?.goal
                                ? getLocalizedName(
                                    task.majorTask.goal.name,
                                    currentLanguage,
                                  )
                                : t("common.notAvailable", "Not Available")}
                            </span>
                          </TooltipTrigger>
                          <TooltipContent className="max-w-md break-words">
                            <p>
                              {task.majorTask?.goal
                                ? getLocalizedName(
                                    task.majorTask.goal.name,
                                    currentLanguage,
                                  )
                                : t("common.notAvailable", "Not Available")}
                            </p>
                          </TooltipContent>
                        </Tooltip>
                      </div>
                    </TableCell>
                    <TableCell className="align-top text-left whitespace-nowrap">
                      <span className="font-semibold text-primary-600">
                        {task.weight}%
                      </span>
                    </TableCell>
                    <TableCell className="align-top text-left whitespace-nowrap">
                      <span className="font-semibold text-purple-600">
                        {task.weightFromPlanYear ?? 0}%
                      </span>
                    </TableCell>
                    <TableCell className="align-top text-left whitespace-nowrap">
                      <Badge variant="outline" className="capitalize">
                        {task.measuredBy
                          ? t(
                              `okrReport.${task.measuredBy === "number" ? "Number" : task.measuredBy === "days" ? "Daily" : task.measuredBy}`,
                              task.measuredBy,
                            )
                          : t("common.notAvailable", "Not Available")}
                      </Badge>
                    </TableCell>
                    <TableCell className="align-top text-left whitespace-nowrap">
                      <span className="text-sm text-gray-500">
                        {new Date(task.createdAt).toLocaleDateString()}
                      </span>
                    </TableCell>
                    <TableCell className="align-top text-left whitespace-nowrap">
                      {renderTaskActions(task)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            </div>
          </>
        )}
        {/* Pagination */}
        {totalCount > 0 && (
          <div className="flex items-center justify-between px-2 py-4 border-t mt-2">
            <span className="text-sm text-gray-500">
              {t("majorTask.showing")} {startItem}–{endItem} {t("majorTask.of")}{" "}
              {totalCount}
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPageIndex((p) => Math.max(p - 1, 0))}
                disabled={pageIndex === 0 || isLoadingData}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm text-gray-600">
                {pageIndex + 1} / {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPageIndex((p) => p + 1)}
                disabled={pageIndex + 1 >= totalPages || isLoadingData}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
