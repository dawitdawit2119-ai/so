import { useRef, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "@tanstack/react-query";

import { EPositionTypeKey } from "@/shared/dto/user/meDto";
import { useAuth } from "@/shared/context/AuthContext";
import { usePlanYear } from "@/performance-management/hooks/usePlanYear";
import { getSelectedPositionType } from "@/performance-management/utils/positionTypeUtils";
import {
  DashboardHeader,
  DashboardReportFilters,
  OkrDashboardExportButton,
  DirectorGoalDashboard,
  EmployeeDashboard,
  ErrorPanel,
  GoalDashboard,
  LoadingPanel,
  PageShell,
  TeamLeadDashboard,
  UnsupportedRolePanel,
  type ChartType,
} from "../components/Dashboard";
import {
  useDeputyOkrDashboard,
  useDirectorOkrDashboard,
  useEmployeeOkrDashboard,
  useTeamLeadOkrDashboard,
} from "../hooks/useOkrDashboard";
import { GoalOkrDashboardDto } from "../dto/okrDashboardDto";
import { OkrDashboardQueryParams } from "../services/okrDashboardService";

export const OKRDashboardPage = () => {
  const { yearId } = useParams<{ yearId: string }>();
  const location = useLocation();
  const { t, i18n } = useTranslation();
  const queryClient = useQueryClient();
  const { user, selectedPositionId, loading: authLoading } = useAuth();
  const [chartType, setChartType] = useState<ChartType>("bar");
  const [reportParams, setReportParams] = useState<OkrDashboardQueryParams>(
    {},
  );
  const dashboardRef = useRef<HTMLDivElement>(null);

  const positionType = getSelectedPositionType(user, selectedPositionId);
  const isDeputy = positionType === EPositionTypeKey.DEPUTY;
  const isDirector = positionType === EPositionTypeKey.DIRECTOR;
  const isTeamLead = positionType === EPositionTypeKey.TEAM_LEADER;
  const isEmployee = positionType === EPositionTypeKey.EMPLOYEE;

  const deputyQuery = useDeputyOkrDashboard(yearId, isDeputy, reportParams);
  const directorQuery = useDirectorOkrDashboard(yearId, isDirector, reportParams);
  const teamLeadQuery = useTeamLeadOkrDashboard(yearId, isTeamLead, reportParams);
  const employeeQuery = useEmployeeOkrDashboard(yearId, isEmployee, reportParams);
  const { data: planYearData, isLoading: planYearLoading } = usePlanYear(
    yearId || "",
  );

  const goalDashboard = deputyQuery.data as GoalOkrDashboardDto | undefined;

  const activeQuery = isTeamLead
    ? teamLeadQuery
    : isEmployee
      ? employeeQuery
      : isDirector
        ? directorQuery
        : deputyQuery;
  const activeDashboardQueryKey = isTeamLead
    ? ["okrDashboard", "team-lead", yearId, reportParams]
    : isEmployee
      ? ["okrDashboard", "employee", yearId, reportParams]
      : isDirector
        ? ["okrDashboard", "director", yearId, reportParams]
        : ["okrDashboard", "deputy", yearId, reportParams];

  const isSupportedRole = isDeputy || isDirector || isTeamLead || isEmployee;
  const isLoading = authLoading || activeQuery.isLoading || planYearLoading;
  const isRefreshing = activeQuery.isFetching && !activeQuery.isLoading;
  const navigationPlanYearLabel =
    (location.state as { planYearName?: string; planYearLabel?: string } | null)
      ?.planYearName ||
    (location.state as { planYearName?: string; planYearLabel?: string } | null)
      ?.planYearLabel;
  const planYearLabel =
    (planYearData?.data?.year != null
      ? String(planYearData.data.year)
      : undefined) || navigationPlanYearLabel;
  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: activeDashboardQueryKey });
  };

  if (!yearId) {
    return (
      <PageShell>
        <div className="rounded-lg border border-gray-200 bg-white p-6 text-gray-600 shadow-sm dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300">
          {t(
            "okrDashboard.noPlanYear",
            "Please select a plan year to view the dashboard.",
          )}
        </div>
      </PageShell>
    );
  }

  if (!isSupportedRole && !authLoading) {
    return (
      <PageShell>
        <UnsupportedRolePanel
          title={t(
            "okrDashboard.positionVariantPending",
            "Dashboard variant pending",
          )}
          description={t(
            "okrDashboard.positionVariantPendingDescription",
            "This position type does not have an OKR dashboard endpoint wired yet.",
          )}
        />
      </PageShell>
    );
  }

  const exportDisabled = isLoading || activeQuery.isError;
  const exportFilename = `okr-dashboard-${planYearLabel || yearId}.pdf`;

  return (
    <PageShell>
      <div ref={dashboardRef} className="space-y-6">
        <DashboardHeader
          yearId={yearId}
          yearLabel={planYearLabel}
          eyebrow={
            isTeamLead
              ? t("okrDashboard.teamLeadDashboard", "Team Lead dashboard")
              : isEmployee
                ? t("okrDashboard.employeeDashboard", "Employee dashboard")
                : isDirector
                  ? t("okrDashboard.directorDashboard", "Director dashboard")
                  : t("okrDashboard.deputyDashboard", "Deputy dashboard")
          }
          title={t("okrDashboard.title", "OKR Dashboard")}
          description={
            isTeamLead
              ? t(
                  "okrDashboard.teamLeadDescription",
                  "Detail task progress, employee contribution, and reporting trends for the selected plan year.",
                )
              : isEmployee
                ? t(
                    "okrDashboard.employeeDescription",
                    "Your detail task status, achievement total, and monthly progress for the selected plan year.",
                  )
                : t(
                    "okrDashboard.description",
                    "High level objective progress and task execution for the selected plan year.",
                  )
          }
          onRefresh={handleRefresh}
          isRefreshing={isRefreshing}
          refreshLabel={t("common.refresh", "Refresh")}
          headerActions={
            <OkrDashboardExportButton
              dashboardRef={dashboardRef}
              filename={exportFilename}
              disabled={exportDisabled}
            />
          }
        />

        <DashboardReportFilters
          value={reportParams}
          onApply={setReportParams}
          t={t}
        />

        {isLoading ? (
          <LoadingPanel label={t("common.loading", "Loading...")} />
        ) : activeQuery.isError ? (
          <ErrorPanel
            label={t("okrDashboard.loadError", "Unable to load dashboard data.")}
          />
        ) : isTeamLead ? (
          <TeamLeadDashboard
            data={teamLeadQuery.data}
            chartType={chartType}
            setChartType={setChartType}
            language={i18n.language}
            t={t}
          />
        ) : isEmployee ? (
          <EmployeeDashboard
            data={employeeQuery.data}
            chartType={chartType}
            setChartType={setChartType}
            language={i18n.language}
            t={t}
          />
        ) : isDirector ? (
          <DirectorGoalDashboard
            data={directorQuery.data}
            language={i18n.language}
            t={t}
          />
        ) : (
          <GoalDashboard
            data={goalDashboard}
            chartType={chartType}
            setChartType={setChartType}
            language={i18n.language}
            t={t}
          />
        )}
      </div>
    </PageShell>
  );
};
