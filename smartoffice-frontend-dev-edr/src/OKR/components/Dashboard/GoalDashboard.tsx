import {
  ClipboardList,
  ListChecks,
  Target,
  TrendingUp,
  Users,
} from "lucide-react";

import { GoalOkrDashboardDto } from "@/OKR/dto/okrDashboardDto";
import { ChartPoint, ChartType, DashboardT } from "./types";
import {
  HorizontalProgressChart,
  MonthlyProgressChart,
  StatusChart,
} from "./DashboardCharts";
import { ReportList } from "./ReportList";
import { SummaryCard } from "./SummaryCard";
import {
  getFirstNumber,
  getLocalizedText,
  mapMonthlyProgress,
  mapStatusTotals,
  toNumber,
} from "./utils";

const getPercent = (current: string | number, total: string | number) => {
  const currentValue = toNumber(current);
  const totalValue = toNumber(total);

  if (!totalValue) return 0;
  return Math.round((currentValue / totalValue) * 100);
};

export const GoalDashboard = ({
  data,
  chartType,
  setChartType,
  language,
  t,
}: {
  data?: GoalOkrDashboardDto;
  chartType: ChartType;
  setChartType: (value: ChartType) => void;
  language: string;
  t: DashboardT;
}) => {
  const statusData = mapStatusTotals(data?.overallGoalProgress);
  const goalProgressData = (data?.goals ?? []).slice(0, 8).map((goal) => ({
    name: typeof goal.name === 'string' ? goal.name : getLocalizedText(goal.name, language),
    progress: toNumber(goal.Progress),
  }));
  const teamProgressData = (data?.teamProgress ?? [])
    .slice(0, 8)
    .map((team) => ({
      name: team.parentPositionName || "-",
      progress: getPercent(
        team.currentWeightFromPlanYearSum,
        team.weightFromPlanYearSum,
      ),
    }));
  const employeeProgressData = (data?.employeeProgress ?? [])
    .slice(0, 8)
    .map((employee) => ({
      name: typeof employee.employeeName === 'string' 
        ? employee.employeeName 
        : (typeof employee.name === 'string' ? employee.name : getLocalizedText(employee.name || employee.employeeName, language)),
      progress:
        employee.Progress !== undefined
          ? toNumber(employee.Progress)
          : getPercent(
              employee.currentWeightFromPlanYearSum,
              employee.weightFromPlanYearSum,
            ),
    }));
  const majorTaskProgressData = (data?.majorTaskProgress ?? [])
    .slice(0, 8)
    .map((task) => ({
      name: typeof task.name === 'string' ? task.name : getLocalizedText(task.name, language),
      progress: toNumber(task.Progress),
    }));
  const monthlyProgressData = mapMonthlyProgress(data?.progressOnMonth);

  return (
    <div className="px-6 py-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-5 lg:grid-cols-5 lg:gap-6">
          <SummaryCard
            title={t("okrDashboard.overallAchievement", "Overall achievement")}
            value={getFirstNumber(data?.overallGoalAchievement, "sum")}
            helper={t(
              "okrDashboard.overallAchievementHelper",
              "Sum of reported goal achievements",
            )}
            icon={TrendingUp}
            surface="bg-emerald-50 text-emerald-700 border-emerald-100"
          />
          <SummaryCard
            title={t("okrDashboard.goalCount", "Goals")}
            value={getFirstNumber(data?.goalCount, "count")}
            helper={t(
              "okrDashboard.goalCountHelper",
              "Total goals in this plan year",
            )}
            icon={Target}
            surface="bg-emerald-50 text-emerald-700 border-emerald-100"
          />
          <SummaryCard
            title={t("okrDashboard.majorTaskCount", "Major tasks")}
            value={getFirstNumber(data?.majorTaskCount, "count")}
            helper={t(
              "okrDashboard.majorTaskCountHelper",
              "Major tasks connected to goals",
            )}
            icon={ClipboardList}
            surface="bg-sky-50 text-sky-700 border-sky-100"
          />
          <SummaryCard
            title={t("okrDashboard.detailTaskCount", "Detail tasks")}
            value={getFirstNumber(data?.detailTaskCount, "count")}
            helper={t(
              "okrDashboard.detailTaskCountHelper",
              "Detail tasks reported under major tasks",
            )}
            icon={ListChecks}
            surface="bg-amber-50 text-amber-700 border-amber-100"
          />
          <SummaryCard
            title={t("okrDashboard.employeeCount", "Employees")}
            value={data?.employeeProgress?.length ?? 0}
            helper={t(
              "okrDashboard.employeeCountHelper",
              "Employees participating in detail tasks",
            )}
            icon={Users}
            surface="bg-violet-50 text-violet-700 border-violet-100"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:gap-5 lg:grid-cols-[1.4fr_1fr] lg:gap-6">
          <StatusChart
            data={statusData}
            chartType={chartType}
            setChartType={setChartType}
            title={t("okrDashboard.overallGoalProgress", "Overall goal progress")}
            description={t(
              "okrDashboard.overallGoalProgressDescription",
              "Goal totals grouped by status",
            )}
            t={t}
          />
          <HorizontalProgressChart
            title={t("okrDashboard.goalProgress", "Goal progress")}
            description={t(
              "okrDashboard.goalProgressDescription",
              "Top goals by current progress",
            )}
            data={goalProgressData}
            dataKey="progress"
            name={t("okrDashboard.progress", "Progress")}
            emptyLabel={t("okrDashboard.noGoalsFound", "No goals found")}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:gap-5 lg:grid-cols-2 lg:gap-6">
          <HorizontalProgressChart
            title={t("okrDashboard.majorTaskProgress", "Major task progress")}
            description={t(
              "okrDashboard.majorTaskProgressDescription",
              "Major tasks and their reported progress",
            )}
            data={majorTaskProgressData}
            dataKey="progress"
            name={t("okrDashboard.progress", "Progress")}
            emptyLabel={t(
              "okrDashboard.noMajorTaskProgress",
              "No major task progress found",
            )}
          />
          <MonthlyProgressChart
            title={t("okrDashboard.progressOnMonths", "Progress on months")}
            description={t(
              "okrDashboard.progressOnMonthsDescription",
              "Expected versus current values by month",
            )}
            data={monthlyProgressData}
            t={t}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:gap-5 lg:grid-cols-2 lg:gap-6">
          <HorizontalProgressChart
            title={t("okrDashboard.teamProgress", "Team progress")}
            description={t(
              "okrDashboard.teamProgressDescription",
              "Team progress by position",
            )}
            data={teamProgressData}
            dataKey="progress"
            name={t("okrDashboard.progress", "Progress")}
            emptyLabel={t(
              "okrDashboard.noTeamProgress",
              "No team progress found",
            )}
          />
          <HorizontalProgressChart
            title={t("okrDashboard.employeeProgress", "Employee progress")}
            description={t(
              "okrDashboard.employeeProgressDescription",
              "Current plan-year weight by employee",
            )}
            data={employeeProgressData as ChartPoint[]}
            dataKey="progress"
            name={t("okrDashboard.progress", "Progress")}
            emptyLabel={t(
              "okrDashboard.noEmployeeProgress",
              "No employee progress found",
            )}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:gap-5 lg:grid-cols-2 lg:gap-6">
          <ReportList
            title={t("okrDashboard.goals", "Goals")}
            description={t(
              "okrDashboard.goalsDescription",
              "Goals included in the report",
            )}
            items={data?.goals ?? []}
            language={language}
            valueLabel={t("okrDashboard.weight", "Weight")}
          />
          <ReportList
            title={t("okrDashboard.majorTaskProgress", "Major task progress")}
            description={t(
              "okrDashboard.majorTaskProgressDescription",
              "Major tasks and their reported progress",
            )}
            items={data?.majorTaskProgress ?? []}
            language={language}
            valueLabel={t("okrDashboard.currentWeight", "Current weight")}
          />
        </div>
      </div>
    </div>
  );
};
