import { useParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Plus } from "lucide-react";
import { useAuth } from "@/shared/context/AuthContext";
import { useInfiniteMajorTasksByPlanYear, useMajorTask } from "@/OKR/hooks/useMajorTasks";
import { useDetailTasksForTeamLeader } from "@/OKR/hooks/useDetailTasks";

import { Button } from "@/shared/common/ui/button";
import { DetailTaskTable } from "@/OKR/components";
import { DetailTask } from "@/OKR/services/api/detailTaskService";
import { usePlanYear } from "@/performance-management/hooks/usePlanYear";
import { Skeleton } from "@/shared/common/ui/skeleton";
import { usePageAccessLog } from "@/OKR/hooks/usePageAccessLog";
import { EPositionTypeKey } from "@/shared/dto/user/meDto";
import { useMemo } from "react";
import { MajorTask } from "@/OKR/services/api/majorTaskService";

export const DetailTaskPage = () => {
  const { yearId, goalId, majorTaskId } = useParams<{
    yearId: string;
    goalId?: string;
    majorTaskId?: string;
  }>();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { user, selectedPositionId } = useAuth();

  // Get user's position ID for fetching assigned tasks
  const userPositionId = useMemo(() => {
    return selectedPositionId || user?.employee?.[0]?.positions?.[0]?.employeePositionId;
  }, [selectedPositionId, user]);

  // Fetch detail tasks assigned to this team leader
  const { data: assignedTasksData, isLoading: assignedTasksLoading } =
    useDetailTasksForTeamLeader(yearId || "", userPositionId);

  // Extract unique major task IDs from assigned detail tasks
  const assignedMajorTaskIds = useMemo(() => {
    if (!assignedTasksData?.items) return new Set<string>();
    const ids = new Set<string>();
    assignedTasksData.items.forEach((task) => {
      if (task.majorTaskId) {
        ids.add(task.majorTaskId);
      }
    });
    return ids;
  }, [assignedTasksData]);

  // Fetch all major tasks for the year to display with assigned count
  const { data: majorTasksData, isLoading: majorTasksLoading } = useInfiniteMajorTasksByPlanYear(yearId || "", 100);

  const majorTasks = useMemo(() => {
    if (!majorTasksData?.pages) return [];
    return majorTasksData.pages.flatMap((page) => page.items ?? []);
  }, [majorTasksData]);

  // Filter to only show assigned major tasks and enhance with detail task count
  const assignedMajorTasks = useMemo(() => {
    if (!majorTasks.length || !assignedTasksData?.items) return [];
    
    return majorTasks
      .filter((task): task is MajorTask => !!task.id && assignedMajorTaskIds.has(task.id))
      .map((majorTask) => ({
        ...majorTask,
        detailTaskCount: assignedTasksData.items.filter(
          (dt) => dt.majorTaskId === majorTask.id
        ).length,
      }));
  }, [majorTasks, assignedMajorTaskIds, assignedTasksData]);

  usePageAccessLog({
    page: "Detail Task",
    roles: ["super_admin", "unit_admin", ""],
    positionTypes: [
      EPositionTypeKey.TEAM_LEADER,
      EPositionTypeKey.DIRECTOR,
      EPositionTypeKey.EMPLOYEE,
    ],
  });

  // Fetch plan year details to get the name
  const { data: planYearData, isLoading: planYearLoading } = usePlanYear(
    yearId || "",
  );
  const planYearName = planYearData?.data?.year || yearId;

  const handleCreateForMajorTask = (majorTaskId: string) => {
    navigate(`/objective-management/${yearId}/detail-task/new/${majorTaskId}`);
  };

  const handleEdit = (task: DetailTask) => {
    navigate(`/objective-management/${yearId}/detail-task/${task.id}/edit`);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col gap-4">
        <div className="min-w-0">
          <h1 className="text-xl font-bold text-gray-900 dark:text-white sm:text-2xl">
            {t("organization.detail_task")}
          </h1>
          <div className="mt-2 space-y-1">
            {planYearLoading ? (
              <Skeleton className="h-4 w-32" />
            ) : (
              <p className="text-sm text-gray-500 break-words">
                {t("common.planYear", "Plan Year")}: {planYearName}
              </p>
            )}
            {goalId && (
              <p className="text-sm text-gray-500 break-all">
                {t("common.goal", "Goal")}: {goalId}
              </p>
            )}
            {majorTaskId && (
              <p className="text-sm text-gray-500 break-all">
                {t("common.majorTask", "Major Task")}: {majorTaskId}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Assigned Major Tasks Section */}
      {!assignedTasksLoading && !majorTasksLoading && assignedMajorTasks.length > 0 && (
        <div className="mt-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            {t("common.assignedMajorTasks", "Assigned Major Tasks")}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {assignedMajorTasks.map((task) => (
              <div
                key={task.id}
                className="p-4 border border-green-200 rounded-lg hover:shadow-md hover:border-green-400 transition-all bg-white text-left flex flex-col h-full"
              >
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 truncate">
                    {i18n.language === "am" ? task.name?.am : task.name?.en}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                    {i18n.language === "am" ? task.description?.am : task.description?.en}
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-xs text-gray-500">
                      {t("common.weight", "Weight")}: {task.weight}%
                    </span>
                    <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                      {task.detailTaskCount} {t("common.tasks", "tasks")}
                    </span>
                  </div>
                </div>
                <Button
                  onClick={() => handleCreateForMajorTask(task.id)}
                  className="mt-4 w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  {t("detailTask.createNew", "Create Detail Task")}
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="border-t border-gray-200 pt-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          {t("organization.detail_task", "Detail Tasks")}
        </h2>
        <DetailTaskTable
          yearId={yearId}
          majorTaskId={majorTaskId}
          onEdit={handleEdit}
        />
      </div>
    </div>
  );
};
