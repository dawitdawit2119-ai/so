import { ListChecks, TrendingUp } from "lucide-react";

import { EmployeeOkrDashboardDto } from "@/OKR/dto/okrDashboardDto";
import { ChartType, DashboardT } from "./types";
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

export const EmployeeDashboard = ({
  data,
  chartType,
  setChartType,
  language,
  t,
}: {
  data?: EmployeeOkrDashboardDto;
  chartType: ChartType;
  setChartType: (value: ChartType) => void;
  language: string;
  t: DashboardT;
}) => {
  const statusData = mapStatusTotals(data?.detailTaskStatusProgress);
  const taskProgressData = (data?.detailTaskList ?? []).slice(0, 8).map((task) => ({
    name: typeof task.name === 'string' ? task.name : getLocalizedText(task.name, language),
    progress: toNumber(task.Progress),
  }));
  const monthlyProgressData = mapMonthlyProgress(data?.progressOnMonth);

  return (
    <div className="px-6 py-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-5 lg:gap-6">
          <SummaryCard
            title={t("okrDashboard.achievementTotal", "Achievement total")}
            value={getFirstNumber(data?.achievementTotal, "sum")}
            helper={t("okrDashboard.achievementTotalHelper", "Total achievement reported for your tasks")}
            icon={TrendingUp}
            surface="bg-emerald-50 text-emerald-700 border-emerald-100"
          />
          <SummaryCard
            title={t("okrDashboard.detailTaskCount", "Detail tasks")}
            value={getFirstNumber(data?.detailTaskCount, "count")}
            helper={t("okrDashboard.detailTaskCountHelper", "Detail tasks assigned to you")}
            icon={ListChecks}
            surface="bg-amber-50 text-amber-700 border-amber-100"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:gap-5 lg:grid-cols-[1.2fr_1fr] lg:gap-6">
          <StatusChart
            data={statusData}
            chartType={chartType}
            setChartType={setChartType}
            title={t("okrDashboard.detailTaskStatusProgress", "Detail task status progress")}
            description={t("okrDashboard.detailTaskStatusProgressDescription", "Your detail task totals grouped by status")}
            t={t}
          />
          <HorizontalProgressChart
            title={t("okrDashboard.detailTaskProgress", "Detail task progress")}
            description={t("okrDashboard.detailTaskProgressDescription", "Your top detail tasks by reported progress")}
            data={taskProgressData}
            dataKey="progress"
            name={t("okrDashboard.progress", "Progress")}
            emptyLabel={t("okrDashboard.noDetailTasksFound", "No detail tasks found")}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:gap-5 lg:grid-cols-[1.1fr_1fr] lg:gap-6">
          <MonthlyProgressChart
            title={t("okrDashboard.progressOnMonths", "Progress on months")}
            description={t("okrDashboard.progressOnMonthsDescription", "Expected versus current values by month")}
            data={monthlyProgressData}
            t={t}
          />
          <ReportList
            title={t("okrDashboard.detailTaskProgress", "Detail task progress")}
            description={t("okrDashboard.detailTaskProgressDescription", "Detail tasks and their reported progress")}
            items={data?.detailTaskList ?? []}
            language={language}
            valueLabel={t("okrDashboard.currentWeight", "Current weight")}
          />
        </div>
      </div>
    </div>
  );
};
