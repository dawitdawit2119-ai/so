import { ListChecks, TrendingUp, Users } from "lucide-react";

import { TeamLeadOkrDashboardDto } from "@/OKR/dto/okrDashboardDto";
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

export const TeamLeadDashboard = ({
  data,
  chartType,
  setChartType,
  language,
  t,
}: {
  data?: TeamLeadOkrDashboardDto;
  chartType: ChartType;
  setChartType: (value: ChartType) => void;
  language: string;
  t: DashboardT;
}) => {
  const statusData = mapStatusTotals(data?.detailTaskStatusProgress);
  const taskProgressData = (data?.detailTaskList ?? [])
    .slice(0, 8)
    .map((task) => ({
      name: typeof task.name === 'string' ? task.name : getLocalizedText(task.name, language),
      progress: toNumber(task.Progress),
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
  const monthlyProgressData = mapMonthlyProgress(data?.progressOnMonth);

  return (
    <div className="px-6 py-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-5 lg:grid-cols-4 lg:gap-6">
          <SummaryCard
            title={t("okrDashboard.overallProgress", "Overall progress")}
            value={getFirstNumber(data?.detailTaskProgress, "Progress")}
            helper={t(
              "okrDashboard.overallProgressHelper",
              "Average detail task progress",
            )}
            icon={TrendingUp}
            surface="bg-emerald-50 text-emerald-700 border-emerald-100"
          />
          <SummaryCard
            title={t("okrDashboard.detailTaskCount", "Detail tasks")}
            value={getFirstNumber(data?.detailTaskCount, "count")}
            helper={t(
              "okrDashboard.detailTaskCountHelper",
              "Detail tasks assigned to the team",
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

        <div className="grid grid-cols-1 gap-4 md:gap-5 lg:grid-cols-[1.2fr_1fr] lg:gap-6">
          <StatusChart
            data={statusData}
            chartType={chartType}
            setChartType={setChartType}
            title={t(
              "okrDashboard.detailTaskStatusProgress",
              "Detail task status progress",
            )}
            description={t(
              "okrDashboard.detailTaskStatusProgressDescription",
              "Detail task totals grouped by status",
            )}
            t={t}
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

        <div className="grid grid-cols-1 gap-4 md:gap-5 lg:grid-cols-[1fr_1.1fr] lg:gap-6">
          <HorizontalProgressChart
            title={t("okrDashboard.detailTaskProgress", "Detail task progress")}
            description={t(
              "okrDashboard.detailTaskProgressDescription",
              "Top detail tasks by reported progress",
            )}
            data={taskProgressData}
            dataKey="progress"
            name={t("okrDashboard.progress", "Progress")}
            emptyLabel={t(
              "okrDashboard.noDetailTasksFound",
              "No detail tasks found",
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

        <ReportList
          title={t("okrDashboard.detailTaskProgress", "Detail task progress")}
          description={t(
            "okrDashboard.detailTaskProgressDescription",
            "Detail tasks and their reported progress",
          )}
          items={data?.detailTaskList ?? []}
          language={language}
          valueLabel={t("okrDashboard.currentWeight", "Current weight")}
        />
      </div>
    </div>
  );
};
