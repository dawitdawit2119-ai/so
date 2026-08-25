import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { AdditionalTaskTable } from "../components/additional-task/AdditionalTaskTable";
import { usePageAccessLog } from "../hooks/usePageAccessLog";
import { useAuth } from "@/shared/context/AuthContext";
import { usePlanYear } from "@/performance-management/hooks/usePlanYear";
import { Skeleton } from "@/shared/common/ui/skeleton";
import { MeDto } from "@/shared/dto/user/meDto";

const ADDITIONAL_TASK_PERMISSIONS = {
  view: "can:view:additionalTask",
  create: "can:create:additionalTask",
  update: "can:update:additionalTask",
  delete: "can:delete:additionalTask",
} as const;

const getActivePositionPermissions = (
  user: MeDto | null,
  selectedPositionId: string | null,
): string[] => {
  const allPositions = user?.employee?.flatMap((emp) => emp.positions ?? []) ?? [];
  const active =
    allPositions.find(
      (p) =>
        p.employeePositionId === selectedPositionId || p.id === selectedPositionId,
    ) ?? allPositions[0];
  return active?.permissions?.map((p) => p.key) ?? [];
};

export const AdditionalTaskPage = () => {
  const { yearId } = useParams<{ yearId: string }>();
  const { t } = useTranslation();
  const { user, selectedPositionId } = useAuth();
  const permissions = getActivePositionPermissions(user, selectedPositionId);

  usePageAccessLog({
    page: "Additional Tasks",
    roles: ["super_admin", "unit_admin", ""],
  });

  const { data: planYearData, isLoading: planYearLoading } = usePlanYear(
    yearId || "",
  );

  const canView = permissions.includes(ADDITIONAL_TASK_PERMISSIONS.view);
  const canCreate = permissions.includes(ADDITIONAL_TASK_PERMISSIONS.create);
  const canUpdate = permissions.includes(ADDITIONAL_TASK_PERMISSIONS.update);
  const canDelete = permissions.includes(ADDITIONAL_TASK_PERMISSIONS.delete);

  if (!canView) {
    return (
      <div className="p-6 text-center text-gray-500">
        {t("common.accessDenied", "You do not have permission to view this page.")}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          {t("additionalTask.title", "Additional Tasks")}
        </h1>
        {planYearLoading ? (
          <Skeleton className="h-4 w-32 mt-2" />
        ) : (
          <p className="text-sm text-gray-500 mt-2">
            {t("common.planYear", "Plan Year")}: {planYearData?.data?.year || yearId}
          </p>
        )}
      </div>

      <AdditionalTaskTable
        yearId={yearId || ""}
        canCreate={canCreate}
        canUpdate={canUpdate}
        canDelete={canDelete}
      />
    </div>
  );
};
