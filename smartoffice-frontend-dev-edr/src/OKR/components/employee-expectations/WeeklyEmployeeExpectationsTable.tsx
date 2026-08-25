import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Save, MessageSquare, Calendar } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";
import { useQueryClient } from "@tanstack/react-query";

import { Button } from "@/shared/common/ui/button";
import { Input } from "@/shared/common/ui/input";
import { Textarea } from "@/shared/common/ui/textarea";
import { Label } from "@/shared/common/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/shared/common/ui/popover";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/common/ui/card";
import { Badge } from "@/shared/common/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/shared/common/ui/tabs";
import {
  getCurrentFiscalQuarter,
  getFiscalQuarterMonths,
  getMonthName,
} from "../../utils/fiscalPeriod";

import {
  EmployeeExpectation,
  createEmployeeExpectation,
  updateEmployeeExpectation,
} from "../../services/api/employeeExpectationService";
import { Expectation } from "../../services/api/expectationService";

interface DetailTaskWeeklyExpectation {
  detailTaskId: string;
  detailTaskName: string;
  parentId: string;
  monthlyValue: {
    [month: number]: number;
  };
  weekly: {
    [month: number]: {
      [week: number]: {
        id?: string;
        value: number;
        remark: string;
        isModified: boolean;
      };
    };
  };
}

interface WeeklyEmployeeExpectationsTableProps {
  detailTasks: Array<{
    id: string;
    name: {
      en: string;
      am: string;
    };
  }>;
  existingExpectations: (EmployeeExpectation | Expectation)[];
  year?: number;
  month?: number; // Selected month to display (1-12)
  parentId: string; // Team leader's position ID
  employeePositionId: string; // Current employee's position ID
}

const extractApiErrorMessage = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as Record<string, unknown> | undefined;

    if (data) {
      if (typeof data.message === "string" && data.message.trim()) {
        return data.message;
      }
      if (Array.isArray(data.message)) {
        return data.message.filter((item) => typeof item === "string").join(", ");
      }
      const exception = data.exception as
        | { message?: string; response?: unknown }
        | undefined;
      if (typeof exception?.message === "string" && exception.message.trim()) {
        return exception.message;
      }
      if (typeof exception?.response === "string" && exception.response.trim()) {
        return exception.response;
      }
    }

    const status = error.response?.status;
    if (status === 400 || status === 422) {
      return "The weekly expectation values are invalid. Please review and try again.";
    }
    if (status === 403) {
      return "You do not have permission to save weekly expectations.";
    }
    if (status === 404) {
      return "The related monthly expectation was not found. Please refresh and try again.";
    }
    if (status && status >= 500) {
      return "A server error occurred while saving weekly expectations. Please try again.";
    }
    if (error.message) return error.message;
  }

  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }

  return fallback;
};

export const WeeklyEmployeeExpectationsTable = ({
  detailTasks,
  existingExpectations,
  year = new Date().getFullYear(),
  month,
  parentId,
  employeePositionId,
}: WeeklyEmployeeExpectationsTableProps) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const [taskExpectations, setTaskExpectations] = useState<
    DetailTaskWeeklyExpectation[]
  >([]);
  const [hasChanges, setHasChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  // If month is provided (from parent selector), show only that month
  // Otherwise show all months from the quarter
  const [activeQuarter, setActiveQuarter] = useState<number>(
    month ? Math.ceil(month / 3) : getCurrentFiscalQuarter(),
  );
  const [visibleMonths, setVisibleMonths] = useState<number[]>(
    month ? [month] : getFiscalQuarterMonths(getCurrentFiscalQuarter()),
  );

  useEffect(() => {
    if (month) {
      setVisibleMonths([month]);
    } else {
      setVisibleMonths(getFiscalQuarterMonths(activeQuarter));
    }
  }, [activeQuarter, month]);

  // Initialize data structure
  useEffect(() => {
    const initialData: DetailTaskWeeklyExpectation[] = detailTasks.map(
      (task) => ({
        detailTaskId: task.id,
        detailTaskName: `${task.name?.en || "Unknown"} (${
          task.name?.am || "Unknown"
        })`,
        parentId,
        monthlyValue: Array.from({ length: 12 }, (_, i) => i + 1).reduce(
          (acc, month) => {
            acc[month] = 0;
            return acc;
          },
          {} as { [month: number]: number },
        ),
        weekly: Array.from({ length: 12 }, (_, i) => i + 1).reduce(
          (acc, month) => {
            acc[month] = Array.from({ length: 4 }, (_, j) => j + 1).reduce(
              (weekAcc, week) => {
                weekAcc[week] = {
                  value: 0,
                  remark: "",
                  isModified: false,
                };
                return weekAcc;
              },
              {} as {
                [week: number]: {
                  id?: string;
                  value: number;
                  remark: string;
                  isModified: boolean;
                };
              },
            );
            return acc;
          },
          {} as {
            [month: number]: {
              [week: number]: {
                id?: string;
                value: number;
                remark: string;
                isModified: boolean;
              };
            };
          },
        ),
      }),
    );

    // Load existing expectations
    existingExpectations.forEach(
      (expectation: EmployeeExpectation | Expectation) => {
        if (Number(expectation.year) !== Number(year)) return;

        const taskIndex = initialData.findIndex(
          (task) => task.detailTaskId === expectation.detailTaskId,
        );

        if (taskIndex === -1) return;

        // Team leader monthly expectations (read-only cap in M column)
        if (expectation.timeframe === "monthly" && expectation.month) {
          initialData[taskIndex].monthlyValue[expectation.month] =
            expectation.expectedValue;
        }
        // Employee weekly distribution
        else if (
          expectation.timeframe === "weekly" &&
          expectation.month &&
          expectation.week
        ) {
          initialData[taskIndex].weekly[expectation.month][expectation.week] =
            {
              id: expectation.id,
              value: expectation.expectedValue,
              remark:
                "remark" in expectation && typeof expectation.remark === "string"
                  ? expectation.remark
                  : "",
              isModified: false,
            };
        }
      },
    );

    setTaskExpectations(initialData);
  }, [detailTasks, existingExpectations, year, parentId]);

  const handleWeeklyChange = (
    taskIndex: number,
    month: number,
    week: number,
    value: string,
  ) => {
    // Check if monthly expectation exists for this task and month
    const monthlyExpectation = existingExpectations.find(
      (exp) =>
        exp.detailTaskId === taskExpectations[taskIndex].detailTaskId &&
        exp.timeframe === "monthly" &&
        exp.month === month &&
        Number(exp.year) === Number(year),
    );

    if (!monthlyExpectation?.id && value !== "0" && value !== "") {
      toast.error(
        t(
          "employeeExpectations.monthlyExpectationNotAvailable",
          "For this week monthly expectation is not available",
        ),
      );
      return;
    }

    const numValue = Math.max(0, parseFloat(value) || 0);
    const newData = [...taskExpectations];
    const monthlyCap = newData[taskIndex].monthlyValue[month] || 0;
    const currentWeekValue =
      newData[taskIndex].weekly[month][week]?.value || 0;
    const projectedMonthlyTotal =
      calculateMonthlyTotal(taskIndex, month) - currentWeekValue + numValue;

    if (monthlyCap > 0 && projectedMonthlyTotal > monthlyCap + 0.001) {
      toast.error(
        t(
          "employeeExpectations.exceedsMonthlyCap",
          "Weekly total ({{total}}) cannot exceed the team leader monthly expectation ({{cap}}) for {{month}}.",
          {
            total: projectedMonthlyTotal.toFixed(1),
            cap: monthlyCap.toFixed(1),
            month: getMonthName(month),
          },
        ),
      );
      return;
    }

    newData[taskIndex].weekly[month][week] = {
      ...newData[taskIndex].weekly[month][week],
      value: numValue,
      isModified: true,
    };
    setTaskExpectations(newData);
    setHasChanges(true);
  };

  const handleWeeklyRemarkChange = (
    taskIndex: number,
    month: number,
    week: number,
    value: string,
  ) => {
    const newData = [...taskExpectations];
    newData[taskIndex].weekly[month][week] = {
      ...newData[taskIndex].weekly[month][week],
      remark: value,
      isModified: true,
    };
    setTaskExpectations(newData);
    setHasChanges(true);
  };

  const calculateMonthlyTotal = (taskIndex: number, month: number) => {
    return Object.values(
      taskExpectations[taskIndex]?.weekly[month] || {},
    ).reduce((sum, week) => sum + week.value, 0);
  };

  const calculateYearlyTotal = (taskIndex: number) => {
    let total = 0;
    for (let month = 1; month <= 12; month++) {
      total += calculateMonthlyTotal(taskIndex, month);
    }
    return total;
  };

  const handleSave = async () => {
    const operations: Array<{
      label: string;
      promise: Promise<unknown>;
    }> = [];
    const missingMonthly: string[] = [];
    const missingRemarks: string[] = [];

    taskExpectations.forEach((taskData, taskIndex) => {
      Object.entries(taskData.weekly).forEach(([month, monthData]) => {
        Object.entries(monthData).forEach(([week, weekData]) => {
          if (!weekData.isModified) return;

          const willSave = !!weekData.id || weekData.value > 0;
          if (!willSave) return;

          const monthNumber = parseInt(month);
          const monthlyExpectation = existingExpectations.find(
            (exp) =>
              exp.detailTaskId === taskData.detailTaskId &&
              exp.timeframe === "monthly" &&
              exp.month === monthNumber &&
              Number(exp.year) === Number(year),
          );

          const label = `${taskData.detailTaskName} - ${getMonthName(monthNumber)} W${week}`;

          if (!monthlyExpectation?.id) {
            missingMonthly.push(label);
            return;
          }

          const remark = weekData.remark?.trim() || "";
          if (!remark) {
            missingRemarks.push(label);
            return;
          }

          const weeklyPayload = {
            detailTaskId: taskData.detailTaskId,
            parentId: monthlyExpectation.id,
            timeframe: "weekly" as const,
            year,
            month: monthNumber,
            week: parseInt(week),
            expectedValue: weekData.value,
            remark,
          };

          if (weekData.id) {
            operations.push({
              label,
              promise: updateEmployeeExpectation({
                id: weekData.id,
                ...weeklyPayload,
              }),
            });
          } else if (weekData.value > 0) {
            operations.push({
              label,
              promise: createEmployeeExpectation(weeklyPayload),
            });
          }
        });
      });
    });

    if (missingMonthly.length > 0) {
      toast.error(
        t(
          "employeeExpectations.missingMonthlyTitle",
          "Cannot save weekly expectations",
        ),
        {
          description: t(
            "employeeExpectations.missingMonthlyDescription",
            "Monthly expectation is not set for: {{items}}. Please ask your team leader to set monthly expectations first.",
            {
              items:
                missingMonthly.slice(0, 3).join(", ") +
                (missingMonthly.length > 3 ? "..." : ""),
            },
          ),
        },
      );
      if (operations.length === 0) return;
    }

    if (missingRemarks.length > 0) {
      toast.error(
        t("expectations.remarkRequired", "Remark required"),
        {
          description: t(
            "employeeExpectations.remarkRequiredDescription",
            "Please add a remark for: {{items}}. Click the message icon on each week cell.",
            {
              items: [...new Set(missingRemarks)].slice(0, 3).join(", "),
            },
          ),
        },
      );
      if (operations.length === 0) return;
    }

    if (operations.length === 0) {
      toast.info(
        t("employeeExpectations.noChangesToSave", "No changes to save"),
      );
      return;
    }

    const exceededMonths: string[] = [];
    taskExpectations.forEach((taskData, taskIndex) => {
      for (let month = 1; month <= 12; month++) {
        const monthlyCap = taskData.monthlyValue[month] || 0;
        if (monthlyCap <= 0) continue;
        const weeklyTotal = calculateMonthlyTotal(taskIndex, month);
        if (weeklyTotal > monthlyCap + 0.001) {
          exceededMonths.push(
            `${taskData.detailTaskName} - ${getMonthName(month)} (${weeklyTotal.toFixed(1)} / ${monthlyCap.toFixed(1)})`,
          );
        }
      }
    });

    if (exceededMonths.length > 0) {
      toast.error(
        t(
          "employeeExpectations.exceedsMonthlyCapTitle",
          "Weekly distribution exceeds team leader monthly expectation",
        ),
        {
          description: exceededMonths.slice(0, 3).join("\n"),
        },
      );
      return;
    }

    try {
      setIsSaving(true);
      const results = await Promise.allSettled(
        operations.map((operation) => operation.promise),
      );

      const failures = results
        .map((result, index) => ({
          result,
          label: operations[index].label,
        }))
        .filter((item) => item.result.status === "rejected");

      if (failures.length === 0) {
        setHasChanges(false);
        const newData = taskExpectations.map((task) => ({
          ...task,
          weekly: Object.fromEntries(
            Object.entries(task.weekly).map(([month, monthData]) => [
              month,
              Object.fromEntries(
                Object.entries(monthData).map(([week, weekData]) => [
                  week,
                  { ...weekData, isModified: false },
                ]),
              ),
            ]),
          ),
        }));
        setTaskExpectations(newData);
        await queryClient.invalidateQueries({
          queryKey: ["employee-expectations"],
        });

        toast.success(
          t(
            "employeeExpectations.weeklyExpectationsSaved",
            "Weekly expectations saved successfully",
          ),
        );
        return;
      }

      const firstFailure = failures[0].result as PromiseRejectedResult;
      const apiMessage = extractApiErrorMessage(
        firstFailure.reason,
        t(
          "employeeExpectations.saveErrorDescription",
          "Please check your values and try again.",
        ),
      );

      if (failures.length === operations.length) {
        toast.error(
          t(
            "employeeExpectations.saveErrorTitle",
            "Failed to save weekly expectations",
          ),
          { description: apiMessage },
        );
        return;
      }

      const failureSummary = failures
        .slice(0, 2)
        .map(
          (failure) =>
            `${failure.label}: ${extractApiErrorMessage(
              (failure.result as PromiseRejectedResult).reason,
              t("employeeExpectations.saveItemFailed", "Save failed"),
            )}`,
        )
        .join("\n");

      toast.error(
        t(
          "employeeExpectations.partialSaveErrorTitle",
          "Some weekly expectations could not be saved",
        ),
        {
          description: `${failureSummary}${
            failures.length > 2 ? `\n+${failures.length - 2} more` : ""
          }`,
        },
      );
    } catch (error: unknown) {
      console.error("Error saving employee expectations:", error);
      toast.error(
        t(
          "employeeExpectations.saveErrorTitle",
          "Failed to save weekly expectations",
        ),
        {
          description: extractApiErrorMessage(
            error,
            t(
              "employeeExpectations.saveErrorDescription",
              "Please check your values and try again.",
            ),
          ),
        },
      );
    } finally {
      setIsSaving(false);
    }
  };

  const calculateQuarterTotal = (taskIndex: number) => {
    return visibleMonths.reduce(
      (sum, month) => sum + calculateMonthlyTotal(taskIndex, month),
      0,
    );
  };

  const getAmharicMonthName = (month: number) => {
    // Fiscal year starts with Hamle, so month 1 = Hamle, month 2 = Nehase, etc.
    const fiscalAmharicMonths = [
      "ሐምሌ",
      "ነሐሴ",
      "መስከረም",
      "ጥቅምት",
      "ህዳር",
      "ታህሳስ",
      "ጥር",
      "የካቲት",
      "መጋቢት",
      "ሚያዝያ",
      "ግንቦት",
      "ሰኔ",
    ];
    return fiscalAmharicMonths[month - 1] || "";
  };

  if (detailTasks.length === 0) {
    return (
      <Card>
        <CardContent className="text-center py-12">
          <p className="text-gray-500">
            {t(
              "employeeExpectations.noTasks",
              "No detail tasks assigned for weekly expectations",
            )}
          </p>
        </CardContent>
      </Card>
    );
  }

  const tableGridClass =
    "grid w-full grid-cols-[minmax(0,1.1fr)_repeat(3,minmax(0,1fr))_minmax(48px,0.28fr)] gap-1.5";
  const monthGridClass = "grid min-w-0 grid-cols-5 gap-0.5";

  return (
    <Card className="w-full">
      <CardHeader className="pb-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <CardTitle className="text-lg">
              {t("employeeExpectations.title", "Expert Expectation")}{" "}
              - {year}
            </CardTitle>
            <p className="text-sm text-gray-600 mt-1">
              {month
                ? t(
                    "employeeExpectations.monthDescription",
                    "Weekly expectations for {{month}} - distribute across 4 weeks.",
                    { month: getMonthName(month) }
                  )
                : t(
                    "employeeExpectations.quarterDescription",
                    "Select a quarter to distribute weekly expectations across its months.",
                  )}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            {/* Only show quarter tabs if month is not selected */}
            {!month && (
              <Tabs
                value={activeQuarter.toString()}
                onValueChange={(value) => setActiveQuarter(Number(value))}
              >
                <TabsList className="grid grid-cols-4">
                  <TabsTrigger value="1">Q1</TabsTrigger>
                  <TabsTrigger value="2">Q2</TabsTrigger>
                  <TabsTrigger value="3">Q3</TabsTrigger>
                  <TabsTrigger value="4">Q4</TabsTrigger>
                </TabsList>
              </Tabs>
            )}
            <div className="flex items-center gap-2">
              {hasChanges && (
                <Badge variant="outline" className="bg-yellow-50 text-yellow-700">
                  {t("employeeExpectations.unsavedChanges", "Unsaved Changes")}
                </Badge>
              )}
              <Button
                onClick={handleSave}
                disabled={!hasChanges || isSaving}
                className="bg-primary hover:bg-primary-700"
              >
                <Save className="w-4 h-4 mr-2" />
                {t("common.save", "Save")}
              </Button>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 mt-4">
          <Badge variant="secondary" className="px-3 py-1">
            {month
              ? t("employeeExpectations.showingMonth", "Showing: {{month}} (4 weeks)", {
                  month: getMonthName(month),
                })
              : t("employeeExpectations.showingQuarter", "Showing: Q{{quarter}} ({{start}} - {{end}})", {
                  quarter: activeQuarter,
                  start: getMonthName(visibleMonths[0]),
                  end: getMonthName(visibleMonths[2]),
                })}
          </Badge>
          <span className="text-sm text-gray-500">
            {taskExpectations.length}{" "}
            {t("employeeExpectations.tasksVisible", "tasks")} |{" "}
            {visibleMonths.length * 4}{" "}
            {t("employeeExpectations.weeksVisible", "weeks visible")}
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-8">
        {/* When month is selected, show modern card-based layout */}
        {month && (
          <div className="space-y-8">
            {/* Tasks Sidebar + 4-Week Grid */}
            <div>
              <h3 className="text-lg font-semibold mb-6 text-gray-900 dark:text-white flex items-center gap-2">
                <Calendar className="h-5 w-5 text-blue-600" />
                {t("employeeExpectations.detailTasks", "Detail Tasks")}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {taskExpectations.map((taskData, taskIndex) => {
                      const yearlyTotal = calculateYearlyTotal(taskIndex);
                      const monthlyTotal = calculateMonthlyTotal(taskIndex, month);
                      const monthlyCap = taskData.monthlyValue[month] || 0;
                      const isExceeded = monthlyCap > 0 && monthlyTotal > monthlyCap + 0.001;
                      
                      return (
                        <div
                          key={taskData.detailTaskId}
                          onClick={() => setSelectedTaskId(taskData.detailTaskId)}
                          className={`p-4 rounded-xl border-2 transition-all duration-200 cursor-pointer ${
                            selectedTaskId === taskData.detailTaskId
                              ? "border-blue-600 bg-blue-50 dark:bg-blue-900/20 shadow-md"
                              : isExceeded
                                ? "bg-red-50 dark:bg-red-900/10 border-red-300 dark:border-red-700 hover:border-red-400"
                                : "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600"
                          } hover:shadow-md`}
                        >
                          <div className="space-y-3">
                            {/* Task Name & Status */}
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-bold text-gray-900 dark:text-white leading-snug truncate">
                                  {taskData.detailTaskName.split("(")[0].trim()}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 truncate">
                                  {taskData.detailTaskName.match(/\((.*?)\)/)?.[1] || ""}
                                </p>
                              </div>
                              {isExceeded && (
                                <Badge className="bg-red-600 hover:bg-red-700 text-white text-[10px] flex-shrink-0">
                                  Over
                                </Badge>
                              )}
                            </div>

                            {/* Main Metrics Grid */}
                            <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-gray-100 dark:border-gray-700/50">
                              {/* Monthly Cap */}
                              <div className="bg-gradient-to-br from-blue-50 to-blue-50/50 dark:from-blue-900/20 dark:to-blue-900/10 p-2.5 rounded-lg border border-blue-200 dark:border-blue-700/30">
                                <p className="text-xs font-semibold text-blue-700 dark:text-blue-300 uppercase tracking-wide">
                                  {t("expectations.cap", "Cap")}
                                </p>
                                <p className="text-lg font-bold text-blue-600 dark:text-blue-400 mt-1">
                                  {monthlyCap.toFixed(1)}
                                </p>
                              </div>

                              {/* Monthly Used */}
                              <div className={`p-2.5 rounded-lg border ${
                                isExceeded
                                  ? "bg-gradient-to-br from-red-50 to-red-50/50 dark:from-red-900/20 dark:to-red-900/10 border-red-200 dark:border-red-700/30"
                                  : "bg-gradient-to-br from-blue-50 to-blue-50/50 dark:from-blue-900/20 dark:to-blue-900/10 border-blue-200 dark:border-blue-700/30"
                              }`}>
                                <p className={`text-xs font-semibold uppercase tracking-wide ${
                                  isExceeded
                                    ? "text-red-700 dark:text-red-300"
                                    : "text-blue-700 dark:text-blue-300"
                                }`}>
                                  {t("expectations.used", "Used")}
                                </p>
                                <p className={`text-lg font-bold mt-1 ${
                                  isExceeded
                                    ? "text-red-600 dark:text-red-400"
                                    : "text-blue-600 dark:text-blue-400"
                                }`}>
                                  {monthlyTotal.toFixed(1)}
                                </p>
                              </div>
                            </div>

                            {/* Yearly Total */}
                            <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 p-2.5 rounded-lg border border-green-200 dark:border-green-700/30">
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold text-green-700 dark:text-green-300 uppercase tracking-wide">
                                  {t("employeeExpectations.yearlyTotal", "Yearly")}
                                </span>
                                <span className="text-lg font-bold text-green-600 dark:text-green-400">
                                  {yearlyTotal.toFixed(1)}
                                </span>
                              </div>
                            </div>

                            {/* Progress Bar */}
                            <div className="pt-1">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-semibold text-gray-600 dark:text-gray-300">
                                  {t("expectations.monthProgress", "Month Progress")}
                                </span>
                                <span className={`text-xs font-bold ${
                                  isExceeded
                                    ? "text-red-600 dark:text-red-400"
                                    : "text-blue-600 dark:text-blue-400"
                                }`}>
                                  {((monthlyTotal / (monthlyCap || 1)) * 100).toFixed(0)}%
                                </span>
                              </div>
                              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 overflow-hidden shadow-sm">
                                <div
                                  className={`h-full transition-all duration-300 rounded-full ${
                                    isExceeded
                                      ? "bg-gradient-to-r from-red-500 to-red-400"
                                      : "bg-gradient-to-r from-blue-500 via-blue-400 to-cyan-400"
                                  }`}
                                  style={{
                                    width: `${
                                      monthlyCap > 0
                                        ? Math.min((monthlyTotal / monthlyCap) * 100, 100)
                                        : 0
                                    }%`,
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
              </div>
            </div>

            {/* Week Grid for Selected Task - Below */}
            {selectedTaskId ? (
              <div>
                <h3 className="text-lg font-semibold mb-6 text-gray-900 dark:text-white flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-blue-600" />
                  {t("expectations.weeklyBreakdown", "Weekly Breakdown")} - {getMonthName(month)}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                      {[1, 2, 3, 4].map((week) => {
                        const selectedTask = taskExpectations.find(t => t.detailTaskId === selectedTaskId);
                        const weekData = selectedTask?.weekly[month]?.[week];
                        const taskIndex = taskExpectations.findIndex(t => t.detailTaskId === selectedTaskId);
                        
                        return (
                          <Card key={week} className="border-l-4 border-l-blue-600 shadow-sm hover:shadow-md transition-shadow">
                            <CardHeader className="pb-3">
                              <div className="flex items-center justify-between">
                                <CardTitle className="text-base font-semibold text-gray-900 dark:text-white">
                                  {t("expectations.week", "Week")} {week}
                                </CardTitle>
                                <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">
                                  {(weekData?.value || 0).toFixed(1)}
                                </Badge>
                              </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                              <div className="space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                  <Popover>
                                    <PopoverTrigger asChild>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-7 w-7 p-0 flex-shrink-0"
                                      >
                                        <MessageSquare
                                          className={`h-4 w-4 ${
                                            weekData?.remark?.trim()
                                              ? "text-blue-600 fill-blue-100"
                                              : "text-gray-400"
                                          }`}
                                        />
                                      </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-80">
                                      <div className="space-y-3">
                                        <Label className="font-semibold">
                                          {t("expectations.remarkFor", "Remark for")}{" "}
                                          {selectedTask?.detailTaskName.split("(")[0].trim()} - {getMonthName(month)} W{week}
                                        </Label>
                                        <Textarea
                                          value={weekData?.remark || ""}
                                          onChange={(e) =>
                                            handleWeeklyRemarkChange(
                                              taskIndex,
                                              month,
                                              week,
                                              e.target.value,
                                            )
                                          }
                                          placeholder={t(
                                            "expectations.remarkPlaceholder",
                                            "Add a remark…",
                                          )}
                                          rows={3}
                                          className="text-sm"
                                        />
                                      </div>
                                    </PopoverContent>
                                  </Popover>
                                  <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                                    / {(selectedTask?.monthlyValue[month] || 0).toFixed(1)}
                                  </span>
                                </div>
                                <Input
                                  type="number"
                                  value={weekData?.value || ""}
                                  onChange={(e) =>
                                    handleWeeklyChange(
                                      taskIndex,
                                      month,
                                      week,
                                      e.target.value,
                                    )
                                  }
                                  onFocus={(e) => e.target.select()}
                                  className={`w-full h-10 text-center text-sm font-semibold ${
                                    weekData?.isModified
                                      ? "border-yellow-400 bg-yellow-50 dark:bg-yellow-900/20"
                                      : "border-gray-200 dark:border-gray-700"
                                  }`}
                                  min="0"
                                  step="any"
                                  placeholder="0"
                                />
                              </div>
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
              </div>
            ) : (
              <Card className="border-dashed">
                <div className="p-12 text-center">
                  <Calendar className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                  <p className="text-gray-500 dark:text-gray-400">
                    {t(
                      "employeeExpectations.selectDetailTask",
                      "Select a detail task from the list above to view and edit its weekly expectations"
                    )}
                  </p>
                </div>
              </Card>
            )}
          </div>
        )}

        {/* When no month is selected, show compact table view for multi-month quarters */}
        {!month && (
          <div className="w-full overflow-x-auto pb-2">
            <div className="w-full min-w-0">
              {/* Month Headers */}
              <div className={`${tableGridClass} mb-2`}>
                <div className="bg-gray-50 dark:bg-gray-800 p-2 rounded-md border dark:border-gray-700">
                  <div className="font-semibold text-center text-xs text-gray-900 dark:text-white">
                    {t("employeeExpectations.detailTask", "Detail Task")}
                  </div>
                </div>
                {visibleMonths.map((month) => (
                  <div
                    key={month}
                    className="text-center font-semibold p-2 bg-blue-50 dark:bg-blue-900/30 rounded-md border dark:border-blue-800 min-w-0"
                  >
                    <div className="text-xs text-gray-900 dark:text-white">{getMonthName(month)}</div>
                    <div className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5 truncate">
                      {getAmharicMonthName(month)}
                    </div>
                  </div>
                ))}
                <div className="bg-green-50 dark:bg-green-900/30 p-2 rounded-md border border-green-200 dark:border-green-800">
                  <div className="font-semibold text-center text-[10px] leading-tight text-gray-900 dark:text-white">
                    {t("employeeExpectations.yearlyTotal", "Yearly Total")}
                  </div>
                </div>
              </div>

              {/* Week Headers */}
              <div className={`${tableGridClass} mb-3`}>
                <div />
                {visibleMonths.map((month) => (
                  <div key={month} className={monthGridClass}>
                    {[1, 2, 3, 4].map((week) => (
                      <div
                        key={week}
                        className="text-[10px] text-center py-1 px-0.5 bg-gray-50 dark:bg-gray-800 rounded border dark:border-gray-700 font-medium text-gray-900 dark:text-white"
                      >
                        W{week}
                      </div>
                    ))}
                    <div className="text-[10px] text-center py-1 px-0.5 bg-purple-100 dark:bg-purple-900/30 rounded border dark:border-purple-800 font-medium text-purple-700 dark:text-purple-300">
                      {t("employeeExpectations.monthlyShort", "M")}
                    </div>
                  </div>
                ))}
                <div />
              </div>

              {/* Data Rows */}
              {taskExpectations.map((taskData, taskIndex) => (
                <div key={taskData.detailTaskId} className="mb-3">
                  <div className={tableGridClass}>
                    <div className="p-2 bg-gray-50 dark:bg-gray-800 rounded-md border dark:border-gray-700 min-w-0">
                      <div
                        className="font-medium text-xs mb-0.5 truncate text-gray-900 dark:text-white"
                        title={taskData.detailTaskName}
                      >
                        {taskData.detailTaskName.split("(")[0].trim()}
                      </div>
                      <div
                        className="text-[10px] text-gray-500 dark:text-gray-400 truncate"
                        title={taskData.detailTaskName}
                      >
                        {taskData.detailTaskName.match(/\((.*?)\)/)?.[1] || ""}
                      </div>
                      <Badge variant="outline" className="text-[10px] mt-1 h-5 px-1 dark:bg-gray-900 dark:border-gray-600">
                        Q{activeQuarter}: {calculateQuarterTotal(taskIndex).toFixed(1)}
                      </Badge>
                    </div>

                    {visibleMonths.map((month) => (
                      <div key={month} className={monthGridClass}>
                        {[1, 2, 3, 4].map((week) => {
                          const weekData = taskData.weekly[month]?.[week];
                          return (
                            <div key={week} className="relative min-w-0">
                              <Input
                                type="number"
                                value={weekData?.value || ""}
                                onChange={(e) =>
                                  handleWeeklyChange(
                                    taskIndex,
                                    month,
                                    week,
                                    e.target.value,
                                  )
                                }
                                onFocus={(e) => e.target.select()}
                                className={`w-full min-w-0 text-center h-7 text-[11px] font-medium pl-0.5 pr-3.5 dark:bg-gray-900 dark:border-gray-700 ${
                                  weekData?.isModified
                                    ? "border-yellow-400 bg-yellow-50 dark:bg-yellow-900/20"
                                    : "border-gray-200 dark:border-gray-700"
                                }`}
                                min="0"
                                step="any"
                                placeholder="0"
                              />
                              <Popover>
                                <PopoverTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="absolute right-0 top-1/2 -translate-y-1/2 h-4 w-4 p-0"
                                  >
                                    <MessageSquare
                                      className={`h-3 w-3 ${
                                        weekData?.remark?.trim()
                                          ? "text-blue-500"
                                          : "text-gray-400"
                                      }`}
                                    />
                                  </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-80">
                                  <div className="space-y-2">
                                    <Label>
                                      {t("expectations.remarkFor", "Remark for")}{" "}
                                      {getMonthName(month)} W{week}
                                    </Label>
                                    <Textarea
                                      value={weekData?.remark || ""}
                                      onChange={(e) =>
                                        handleWeeklyRemarkChange(
                                          taskIndex,
                                          month,
                                          week,
                                          e.target.value,
                                        )
                                      }
                                      placeholder={t(
                                        "expectations.remarkPlaceholder",
                                        "Add a remark…",
                                      )}
                                      rows={2}
                                    />
                                  </div>
                                </PopoverContent>
                              </Popover>
                            </div>
                          );
                        })}
                        <div
                          className={`font-semibold text-center px-0.5 rounded border text-[11px] flex items-center justify-center min-h-7 min-w-0 dark:border-purple-800 ${
                            (taskData.monthlyValue[month] || 0) > 0 &&
                            calculateMonthlyTotal(taskIndex, month) >
                              (taskData.monthlyValue[month] || 0) + 0.001
                              ? "bg-red-50 dark:bg-red-900/20 border-red-300 dark:border-red-800 text-red-700 dark:text-red-400"
                              : "bg-purple-50 dark:bg-purple-900/20 border-purple-300 text-purple-700 dark:text-purple-300"
                          }`}
                          title={
                            (taskData.monthlyValue[month] || 0) > 0
                              ? t(
                                  "employeeExpectations.monthlyCapHint",
                                  "Team leader monthly expectation: {{cap}}",
                                  {
                                    cap: (taskData.monthlyValue[month] || 0).toFixed(1),
                                  },
                                )
                              : undefined
                          }
                        >
                          {(taskData.monthlyValue[month] || 0).toFixed(1)}
                        </div>
                      </div>
                    ))}

                    <div className="font-bold text-center p-1.5 bg-green-50 dark:bg-green-900/20 rounded-md border border-green-200 dark:border-green-800 text-primary-700 dark:text-primary-400 text-sm flex items-center justify-center min-w-0">
                      {calculateYearlyTotal(taskIndex).toFixed(1)}
                    </div>
                  </div>
                </div>
              ))}

              {/* Monthly Totals Row */}
              <div className={`${tableGridClass} mt-2 pt-3 border-t dark:border-gray-700`}>
                <div className="font-semibold text-center p-2 bg-gray-100 dark:bg-gray-800 rounded-md text-xs text-gray-900 dark:text-white">
                  {t("employeeExpectations.monthlyTotals", "Monthly Totals")}
                </div>
                {visibleMonths.map((month) => (
                  <div key={month} className={monthGridClass}>
                    {[1, 2, 3, 4].map((week) => (
                      <div
                        key={week}
                        className="font-semibold text-center py-1 px-0.5 bg-blue-50 dark:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800 text-[10px] text-gray-900 dark:text-white"
                      >
                        {taskExpectations
                          .reduce(
                            (sum, task) =>
                              sum + (task.weekly[month]?.[week]?.value || 0),
                            0,
                          )
                          .toFixed(1)}
                      </div>
                    ))}
                    <div className="font-semibold text-center py-1 px-0.5 bg-purple-50 dark:bg-purple-900/20 rounded border border-purple-300 dark:border-purple-800 text-[10px] text-gray-900 dark:text-white">
                      {taskExpectations
                        .reduce(
                          (sum, task) => sum + (task.monthlyValue[month] || 0),
                          0,
                        )
                        .toFixed(1)}
                    </div>
                  </div>
                ))}
                <div className="font-bold text-center p-1.5 bg-green-100 dark:bg-green-900/30 rounded-md border border-green-300 dark:border-green-800 text-sm text-gray-900 dark:text-white">
                  {taskExpectations
                    .reduce(
                      (sum, task) =>
                        sum + calculateYearlyTotal(taskExpectations.indexOf(task)),
                      0,
                    )
                    .toFixed(1)}
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>

      {/* Instructions */}
      <div className="border-t dark:border-gray-700 px-6 py-4 bg-blue-50 dark:bg-blue-900/20">
        <p className="text-sm text-blue-800 dark:text-blue-300">
          <strong>
            {t("employeeExpectations.instructions", "Instructions")}:
          </strong>{" "}
          {month
            ? t(
                "employeeExpectations.instructionsTextMonth",
                "Distribute weekly expectations for each detail task. Weekly totals must not exceed the team leader monthly expectation shown on the right. Click the message icon on each week to add a required remark before saving.",
              )
            : t(
                "employeeExpectations.instructionsTextQuarter",
                "Select a quarter to view its months and weeks. Distribute weekly expectations for each detail task. Weekly totals must not exceed the team leader monthly expectation (M column). Click the message icon on each week to add a required remark before saving.",
              )}
        </p>
      </div>
    </Card>
  );
};
