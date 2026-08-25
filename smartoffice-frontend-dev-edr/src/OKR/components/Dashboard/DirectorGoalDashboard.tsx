import {
  CalendarRange,
  ClipboardList,
  ListChecks,
  Target,
  TrendingUp,
} from "lucide-react";

import {
  DirectorDashboardV2Dto,
  DirectorDashboardV2GoalDto,
  DirectorDashboardV2MajorTaskDto,
  DirectorDashboardV2ProgressOnMonthDto,
} from "@/OKR/dto/okrDashboardDto";
import { EmptyState } from "./DashboardLayout";
import {
  HorizontalProgressChart,
  MonthlyProgressChart,
} from "./DashboardCharts";
import { SummaryCard } from "./SummaryCard";
import { DashboardT } from "./types";
import { getFirstNumber, getLocalizedText, toNumber } from "./utils";
import { useLocalizedName } from "@/shared/common/localizedName";

const getPercent = (current: string | number, total: string | number) => {
  const currentValue = toNumber(current);
  const totalValue = toNumber(total);

  if (!totalValue) return 0;
  return Math.round((currentValue / totalValue) * 100);
};

const DirectorProgressList = ({
  title,
  description,
  items,
  language,
  valueLabel,
  emptyLabel,
}: {
  title: string;
  description: string;
  items: Array<DirectorDashboardV2GoalDto | DirectorDashboardV2MajorTaskDto>;
  language: string;
  valueLabel: string;
  emptyLabel: string;
}) => (
  <div className="rounded-lg border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
    <div className="border-b border-gray-100 p-4 md:p-5 dark:border-gray-800">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-950 dark:text-white">
        <ClipboardList className="h-5 w-5 text-primary" />
        {title}
      </h2>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        {description}
      </p>
    </div>
    <div className="divide-y divide-gray-100 dark:divide-gray-800">
      {items.length ? (
        items.slice(0, 8).map((item) => (
          <div key={item.id} className="p-4 md:p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h3 className="truncate text-sm font-semibold text-gray-950 dark:text-white">
                  {typeof item.name === 'string' ? item.name : getLocalizedText(item.name, language)}
                </h3>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  {valueLabel}: {toNumber(item.currentWeight).toLocaleString()}{" "}
                  / {toNumber(item.weight).toLocaleString()}
                </p>
              </div>
              <p className="shrink-0 text-sm font-semibold text-gray-950 dark:text-white">
                {toNumber(item.Progress).toLocaleString()}%
              </p>
            </div>
            <div className="mt-3 h-2 rounded-full bg-gray-100 dark:bg-gray-800">
              <div
                className="h-2 rounded-full bg-primary"
                style={{
                  width: `${Math.min(100, Math.max(0, toNumber(item.Progress)))}%`,
                }}
              />
            </div>
          </div>
        ))
      ) : (
        <div className="p-5">
          <EmptyState label={emptyLabel} />
        </div>
      )}
    </div>
  </div>
);

const MonthlyProgressList = ({
  items,
  language,
  t,
}: {
  items: DirectorDashboardV2ProgressOnMonthDto[];
  language: string;
  t: DashboardT;
}) => (
  <div className="rounded-lg border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
    <div className="border-b border-gray-100 p-4 md:p-5 dark:border-gray-800">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-950 dark:text-white">
        <CalendarRange className="h-5 w-5 text-primary" />
        {t(
          "okrDashboard.monthlyDetailProgress",
          "Monthly detail task progress",
        )}
      </h2>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        {t(
          "okrDashboard.monthlyDetailProgressDescription",
          "Recent monthly progress entries by task and position",
        )}
      </p>
    </div>
    <div className="divide-y divide-gray-100 dark:divide-gray-800">
      {items.length ? (
        items.slice(0, 8).map((item) => (
          <div key={item.id} className="p-4 md:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <h3 className="truncate text-sm font-semibold text-gray-950 dark:text-white">
                  {typeof item.detailTask?.name === 'string' ? item.detailTask.name : getLocalizedText(item.detailTask?.name, language)}
                </h3>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  {typeof item.majorTask?.name === 'string' ? item.majorTask.name : getLocalizedText(item.majorTask?.name, language)} |{" "}
                  {typeof item.goal?.name === 'string' ? item.goal.name : getLocalizedText(item.goal?.name, language)}
                </p>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  {typeof item.position?.name === 'string' ? item.position.name : getLocalizedText(item.position?.name, language)}
                  {item.position?.key ? ` (${item.position.key})` : ""}
                </p>
              </div>
              <div className="shrink-0 text-left sm:text-right">
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                  {item.year}-{String(item.month).padStart(2, "0")}
                </p>
                <p className="text-sm font-semibold text-gray-950 dark:text-white">
                  {toNumber(item.currentValue).toLocaleString()} /{" "}
                  {toNumber(item.expectedValue).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        ))
      ) : (
        <div className="p-5">
          <EmptyState
            label={t(
              "okrDashboard.noMonthlyProgress",
              "No monthly progress found",
            )}
          />
        </div>
      )}
    </div>
  </div>
);

export const DirectorGoalDashboard = ({
  data,
  language,
  t,
}: {
  data?: DirectorDashboardV2Dto;
  language: string;
  t: DashboardT;
}) => {
  const goalProgressData = (data?.goalList ?? []).slice(0, 8).map((goal) => ({
    name: typeof goal.name === 'string' ? goal.name : getLocalizedText(goal.name, language),
    progress: toNumber(goal.Progress),
  }));
  const localizedName = useLocalizedName();
  const majorTaskProgressData = (data?.majorTaskList ?? [])
    .slice(0, 8)
    .map((task) => ({
      name: typeof task.name === 'string' ? task.name : getLocalizedText(task.name, language),
      progress: toNumber(task.Progress),
    }));
  const positionProgressData = (data?.positionProgress ?? [])
    .slice(0, 8)
    .map((position) => ({
      name: localizedName(position.parentPositionName) || "-",
      progress: getPercent(
        position.currentWeightFromPlanYearSum,
        position.weightFromPlanYearSum,
      ),
    }));
  const monthlyProgressData = (data?.progressOnMonth ?? [])
    .slice(0, 12)
    .map((item) => ({
      period: `${item.year}-${String(item.month).padStart(2, "0")}`,
      expected: toNumber(item.expectedValue),
      current: toNumber(item.currentValue),
    }));

  return (
    <div className="px-6 py-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-5 lg:grid-cols-4 lg:gap-6">
          <SummaryCard
            title={t("okrDashboard.currentWeightSum", "Current weight")}
            value={getFirstNumber(data?.sumOfCurrentWeight, "sum")}
            helper={t(
              "okrDashboard.currentWeightSumHelper",
              "Total current weight reported",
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
            surface="bg-sky-50 text-sky-700 border-sky-100"
          />
          <SummaryCard
            title={t("okrDashboard.majorTaskCount", "Major tasks")}
            value={getFirstNumber(data?.majorTaskCount, "count")}
            helper={t(
              "okrDashboard.majorTaskCountHelper",
              "Major tasks connected to goals",
            )}
            icon={ClipboardList}
            surface="bg-amber-50 text-amber-700 border-amber-100"
          />
          <SummaryCard
            title={t("okrDashboard.detailTaskCount", "Detail tasks")}
            value={getFirstNumber(data?.detailTaskCount, "count")}
            helper={t(
              "okrDashboard.detailTaskCountHelper",
              "Detail tasks reported under major tasks",
            )}
            icon={ListChecks}
            surface="bg-violet-50 text-violet-700 border-violet-100"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:gap-5 lg:grid-cols-2 lg:gap-6">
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
        </div>

        <div className="grid grid-cols-1 gap-4 md:gap-5 lg:grid-cols-[1fr_1.2fr] lg:gap-6">
          <HorizontalProgressChart
            title={t("okrDashboard.positionProgress", "Position progress")}
            description={t(
              "okrDashboard.positionProgressDescription",
              "Top positions by current progress",
            )}
            data={positionProgressData}
            dataKey="progress"
            name={t("okrDashboard.progress", "Progress")}
            emptyLabel={t(
              "okrDashboard.noPositionProgress",
              "No position progress found",
            )}
          />
          <MonthlyProgressChart
            title={t("okrDashboard.monthlyProgress", "Monthly progress")}
            description={t(
              "okrDashboard.monthlyProgressDescription",
              "Expected and current values by month",
            )}
            data={monthlyProgressData}
            t={t}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:gap-5 lg:grid-cols-2 lg:gap-6">
          <DirectorProgressList
            title={t("okrDashboard.goals", "Goals")}
            description={t(
              "okrDashboard.goalsDescription",
              "Goals included in the report",
            )}
            items={data?.goalList ?? []}
            language={language}
            valueLabel={t("okrDashboard.weight", "Weight")}
            emptyLabel={t("okrDashboard.noGoalsFound", "No goals found")}
          />
          <DirectorProgressList
            title={t("okrDashboard.majorTasks", "Major tasks")}
            description={t(
              "okrDashboard.majorTaskProgressDescription",
              "Major tasks and their reported progress",
            )}
            items={data?.majorTaskList ?? []}
            language={language}
            valueLabel={t("okrDashboard.weight", "Weight")}
            emptyLabel={t(
              "okrDashboard.noMajorTaskProgress",
              "No major task progress found",
            )}
          />
        </div>

        <MonthlyProgressList
          items={data?.progressOnMonth ?? []}
          language={language}
          t={t}
        />
      </div>
    </div>
  );
};
