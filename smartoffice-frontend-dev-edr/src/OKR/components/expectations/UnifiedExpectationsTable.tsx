import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Save, MessageSquare } from "lucide-react";

import { useToast } from "@/shared/common/ui/use-toast";
import { Button } from "@/shared/common/ui/button";
import { Input } from "@/shared/common/ui/input";
import { Textarea } from "@/shared/common/ui/textarea";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/common/ui/card";
import { Badge } from "@/shared/common/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/shared/common/ui/popover";
import { Label } from "@/shared/common/ui/label";

import { useExpectationMutations } from "../../hooks/useExpectations";
import { Expectation } from "../../services/api/expectationService";

interface DetailTaskExpectation {
  detailTaskId: string;
  detailTaskName: string;
  yearly: {
    id?: string;
    value: number;
    remark: string;
    isModified: boolean;
  };
  monthly: {
    [month: number]: {
      id?: string;
      value: number;
      remark: string; // new – remark per month
      isModified: boolean;
    };
  };
}

interface UnifiedExpectationsTableProps {
  detailTasks: Array<{
    id: string;
    name: {
      en: string;
      am: string;
    };
  }>;
  existingExpectations: Expectation[];
  year?: number;
  employeePositionId?: string;
  quarterMonths?: number[]; // Array of months (1-12) for the selected quarter
}

export const UnifiedExpectationsTable = ({
  detailTasks,
  existingExpectations,
  year = new Date().getFullYear(),
  employeePositionId,
  quarterMonths,
}: UnifiedExpectationsTableProps) => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const { create, update } = useExpectationMutations();

  const [taskExpectations, setTaskExpectations] = useState<
    DetailTaskExpectation[]
  >([]);
  const [hasChanges, setHasChanges] = useState(false);

  // Initialize data structure
  useEffect(() => {
    const initialData: DetailTaskExpectation[] = detailTasks.map((task) => ({
      detailTaskId: task.id,
      detailTaskName: `${task.name?.en || "Unknown"} (${
        task.name?.am || "Unknown"
      })`,
      yearly: {
        value: 0,
        remark: "",
        isModified: false,
      },
      monthly: Array.from({ length: 12 }, (_, i) => i + 1).reduce(
        (acc, month) => {
          acc[month] = {
            value: 0,
            remark: "",
            isModified: false,
          };
          return acc;
        },
        {} as {
          [month: number]: {
            id?: string;
            value: number;
            remark: string;
            isModified: boolean;
          };
        },
      ),
    }));

    // Load existing expectations
    existingExpectations.forEach((expectation: Expectation) => {
      if (expectation.year === year) {
        const taskIndex = initialData.findIndex(
          (task) => task.detailTaskId === expectation.detailTaskId,
        );

        if (taskIndex !== -1) {
          if (expectation.timeframe === "yearly") {
            initialData[taskIndex].yearly = {
              id: expectation.id,
              value: expectation.expectedValue,
              remark: expectation.remark ?? "",
              isModified: false,
            };
          } else if (expectation.timeframe === "monthly" && expectation.month) {
            initialData[taskIndex].monthly[expectation.month] = {
              id: expectation.id,
              value: expectation.expectedValue,
              remark: expectation.remark ?? "",
              isModified: false,
            };
          }
        }
      }
    });

    setTaskExpectations(initialData);
  }, [detailTasks, existingExpectations, year]);

  // Handlers for yearly value & remark
  const handleYearlyChange = (taskIndex: number, value: string) => {
    const numValue = Math.max(0, parseFloat(value) || 0);
    const newData = [...taskExpectations];
    newData[taskIndex].yearly = {
      ...newData[taskIndex].yearly,
      value: numValue,
      isModified: true,
    };
    setTaskExpectations(newData);
    setHasChanges(true);
  };

  const handleYearlyRemarkChange = (taskIndex: number, value: string) => {
    const newData = [...taskExpectations];
    newData[taskIndex].yearly = {
      ...newData[taskIndex].yearly,
      remark: value,
      isModified: true,
    };
    setTaskExpectations(newData);
    setHasChanges(true);
  };

  // Handlers for monthly value & remark
  const handleMonthlyChange = (
    taskIndex: number,
    month: number,
    value: string,
  ) => {
    const numValue = Math.max(0, parseFloat(value) || 0);
    const newData = [...taskExpectations];
    newData[taskIndex].monthly[month] = {
      ...newData[taskIndex].monthly[month],
      value: numValue,
      isModified: true,
    };
    setTaskExpectations(newData);
    setHasChanges(true);
  };

  const handleMonthlyRemarkChange = (
    taskIndex: number,
    month: number,
    value: string,
  ) => {
    const newData = [...taskExpectations];
    newData[taskIndex].monthly[month] = {
      ...newData[taskIndex].monthly[month],
      remark: value,
      isModified: true,
    };
    setTaskExpectations(newData);
    setHasChanges(true);
  };

  // Calculations
  const calculateMonthlyTotal = (taskIndex: number) => {
    return Object.values(taskExpectations[taskIndex]?.monthly || {}).reduce(
      (sum, month) => sum + month.value,
      0,
    );
  };

  const calculateQuarterTotal = (taskIndex: number, quarter: number) => {
    const startMonth = (quarter - 1) * 3 + 1;
    const endMonth = quarter * 3;
    let total = 0;
    for (let month = startMonth; month <= endMonth; month++) {
      total += taskExpectations[taskIndex]?.monthly[month]?.value || 0;
    }
    return total;
  };

  // Save logic
  const handleSave = async () => {
    // Validation: monthly total <= yearly
    const exceededTask = taskExpectations.find((task) => {
      const monthlyTotal = Object.values(task.monthly).reduce(
        (sum, m) => sum + m.value,
        0,
      );
      return (
        (task.yearly.value > 0 || !!task.yearly.id) &&
        monthlyTotal > task.yearly.value + 0.001
      );
    });
    if (exceededTask) {
      const monthlyTotal = Object.values(exceededTask.monthly).reduce(
        (sum, m) => sum + m.value,
        0,
      );
      toast({
        title: t(
          "expectations.monthlyExceedsYearly",
          "Monthly total exceeds yearly target",
        ),
        description: `Total monthly expectation (${monthlyTotal.toFixed(1)}) cannot exceed the yearly expectation (${exceededTask.yearly.value.toFixed(1)}).`,
        variant: "destructive",
      });
      return;
    }

    // Validation: yearly remark required if yearly value > 0
    const missingYearlyRemark = taskExpectations.find(
      (task) =>
        task.yearly.value > 0 &&
        !task.yearly.remark.trim() &&
        (task.yearly.isModified || !task.yearly.id)
    );
    if (missingYearlyRemark) {
      toast({
        title: t("expectations.remarkRequired", "Remark required"),
        description: t(
          "expectations.remarkRequiredDesc",
          "Please add a remark for all tasks that have a yearly target set.",
        ),
        variant: "destructive",
      });
      return;
    }

    try {
      let hasAnySave = false;
      await Promise.all(
        taskExpectations.map(async (taskData) => {
          let yearlyId = taskData.yearly.id;

          // Step 1: save yearly first so its ID is available for monthly parentId
          if (taskData.yearly.isModified) {
            hasAnySave = true;
            const yearlyPayload = {
              detailTaskId: taskData.detailTaskId,
              employeePositionId: employeePositionId,
              timeframe: "yearly" as const,
              year,
              expectedValue: taskData.yearly.value,
              remark: taskData.yearly.remark.trim(),
            };

            if (yearlyId) {
              await update.mutateAsync({ id: yearlyId, ...yearlyPayload });
            } else if (taskData.yearly.value > 0) {
              const result = await create.mutateAsync(yearlyPayload);
              yearlyId = (result as { id: string }).id;
            }
          }

          // Step 2: save monthly with parentId = yearly ID
          const monthlyToSave = Object.entries(taskData.monthly)
            .filter(([, monthData]) => monthData.isModified);
          
          if (monthlyToSave.length > 0) {
            hasAnySave = true;
            await Promise.all(
              monthlyToSave.map(async ([month, monthData]) => {
                const monthlyPayload = {
                  detailTaskId: taskData.detailTaskId,
                  employeePositionId: employeePositionId,
                  timeframe: "monthly" as const,
                  year,
                  month: parseInt(month),
                  expectedValue: monthData.value,
                  remark: monthData.remark?.trim() || undefined,
                  ...(yearlyId && { parentId: yearlyId }),
                };

                if (monthData.id) {
                  await update.mutateAsync({ id: monthData.id, ...monthlyPayload });
                } else if (monthData.value > 0) {
                  await create.mutateAsync(monthlyPayload);
                }
              }),
            );
          }
        }),
      );

      if (!hasAnySave) {
        toast({
          title: t("expectations.noChanges", "No changes to save"),
          description: t(
            "expectations.noChangesDesc",
            "Make changes to save expectations.",
          ),
          variant: "destructive",
        });
        return;
      }

      // Quarterly remarks are stored locally only – do NOT send to backend
      setHasChanges(false);
      // Reset modified flags for all fields
      const newData = taskExpectations.map((task) => ({
        ...task,
        yearly: { ...task.yearly, isModified: false },
        monthly: Object.fromEntries(
          Object.entries(task.monthly).map(([month, data]) => [
            month,
            { ...data, isModified: false },
          ]),
        ),
      }));
      setTaskExpectations(newData);
      toast({
        title: t("common.saved", "Saved"),
        description: t(
          "expectations.savedSuccess",
          "Expectations saved successfully.",
        ),
      });
    } catch (error: unknown) {
      console.error("Error saving expectations:", error);
      toast({
        title: t("common.error", "Error"),
        description: t(
          "expectations.saveError",
          "Failed to save expectations.",
        ),
        variant: "destructive",
      });
    }
  };

  // Month name helpers (fiscal year starting July)
  const getMonthName = (month: number) => {
    const fiscalMonths = [
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
    ];
    return fiscalMonths[month - 1] || "";
  };

  const getAmharicMonthName = (month: number) => {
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

  // Determine visible months based on selected quarter
  const visibleMonths = quarterMonths && quarterMonths.length > 0 
    ? quarterMonths 
    : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

  if (detailTasks.length === 0) {
    return (
      <Card>
        <CardContent className="text-center py-12">
          <p className="text-gray-500">
            {t(
              "expectations.noExpectations",
              "No expectations found for this plan year",
            )}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full min-w-0">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">
              {t("expectations.title", "Team Leader Expectation")} - {year}
            </CardTitle>
          </div>
          <div className="flex items-center gap-2">
            {hasChanges && (
              <Badge variant="outline" className="bg-yellow-50 text-yellow-700">
                {t("expectations.unsavedChanges", "Unsaved Changes")}
              </Badge>
            )}
            <Button
              onClick={handleSave}
              disabled={!hasChanges || create.isPending || update.isPending}
              className="bg-primary hover:bg-primary-700">
              <Save className="w-4 h-4 mr-2" />
              {t("common.save", "Save")}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <div className={`${quarterMonths && quarterMonths.length === 3 ? "min-w-full" : "min-w-[1600px]"}`}>
            {/* Quarter Headers Row - Only show when displaying all quarters */}
            {!(quarterMonths && quarterMonths.length === 3) && (
            <div className="grid grid-cols-20 gap-1 mb-1">
              <div className="col-span-2"></div>
              {[1, 2, 3, 4].map((quarter) => (
                <div
                  key={quarter}
                  className="col-span-4 grid grid-cols-4 gap-1">
                  <div className="col-span-3 text-center font-semibold p-1 bg-blue-100 rounded">
                    Q{quarter}
                  </div>
                  <div className="text-center font-semibold p-1 bg-orange-100 rounded text-xs">
                    QTotal
                  </div>
                </div>
              ))}
              <div></div>
            </div>
            )}

            {/* Column Headers Row */}
            <div className={`grid gap-1 mb-2 ${quarterMonths && quarterMonths.length === 3 ? "grid-cols-6" : "grid-cols-20"}`}>
              <div className="font-semibold text-center p-2 bg-gray-100 rounded">
                {t("expectations.detailTask", "Detail Task")}
              </div>
              <div className="font-semibold text-center p-2 bg-purple-100 rounded">
                {t("expectations.yearly", "Yearly")}
              </div>
              {quarterMonths && quarterMonths.length === 3 ? (
                // Three months view (quarter)
                <>
                  {quarterMonths.map((m) => (
                    <div key={m} className="font-semibold text-center p-2 bg-blue-100 rounded">
                      <div>{getMonthName(m)}</div>
                      <div className="text-gray-500 text-xs">{getAmharicMonthName(m)}</div>
                    </div>
                  ))}
                </>
              ) : (
                // All quarters view
                [1, 2, 3, 4].map((quarter) => (
                  <div
                    key={quarter}
                    className="col-span-4 grid grid-cols-4 gap-1">
                    {Array.from({ length: 3 }, (_, i) => {
                      const m = (quarter - 1) * 3 + i + 1;
                      return (
                        <div
                          key={m}
                          className="text-xs font-medium text-center p-1 bg-blue-50 rounded">
                          <div>{getMonthName(m)}</div>
                          <div className="text-gray-500">
                            {getAmharicMonthName(m)}
                          </div>
                        </div>
                      );
                    })}
                    <div className="text-xs font-medium text-center p-1 bg-orange-50 rounded">
                      <div>Q{quarter}</div>
                      <div className="text-gray-500">ድምር</div>
                    </div>
                  </div>
                ))
              )}
              <div className="font-semibold text-center p-2 bg-blue-100 rounded">
                {t("expectations.allocated", "Allocated")}
              </div>
            </div>

            {/* Data Rows */}
            {taskExpectations.map((taskData, taskIndex) => {
              const hasYearlySet =
                taskData.yearly.value > 0 || !!taskData.yearly.id;
              const monthlyTotal = calculateMonthlyTotal(taskIndex);
              const isExceeded =
                hasYearlySet && monthlyTotal > taskData.yearly.value + 0.001;
              const remaining = taskData.yearly.value - monthlyTotal;

              return (
                <div key={taskData.detailTaskId} className="mb-3">
                  {/* Main row */}
                  <div className={`grid gap-1 mb-1 ${quarterMonths && quarterMonths.length === 3 ? "grid-cols-6" : "grid-cols-20"}`}>
                    {/* Task name */}
                    <div
                      className="font-medium text-sm p-2 bg-gray-50 rounded truncate"
                      title={taskData.detailTaskName}>
                      {taskData.detailTaskName}
                    </div>

                    {/* Yearly input with remark popover */}
                    <div className="relative">
                      <Input
                        type="number"
                        value={taskData.yearly.value || ""}
                        onChange={(e) =>
                          handleYearlyChange(taskIndex, e.target.value)
                        }
                        onFocus={(e) => e.target.select()}
                        className={`text-center h-10 pr-8 ${
                          taskData.yearly.isModified
                            ? "border-yellow-400 bg-yellow-50"
                            : "border-purple-200 bg-purple-50"
                        }`}
                        min="0"
                        step="any"
                        placeholder="0"
                      />
                      {/* Yearly remark popover */}
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="absolute right-0 top-1/2 -translate-y-1/2 h-6 w-6 p-0">
                            <MessageSquare
                              className={`h-4 w-4 ${
                                taskData.yearly.remark
                                  ? "text-blue-500"
                                  : "text-gray-300"
                              }`}
                            />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-80">
                          <div className="space-y-2">
                            <Label>
                              {t(
                                "expectations.yearlyRemark",
                                "Yearly Remark"
                              )}
                            </Label>
                            <Textarea
                              value={taskData.yearly.remark || ""}
                              onChange={(e) =>
                                handleYearlyRemarkChange(taskIndex, e.target.value)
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

                    {/* Monthly inputs + quarterly totals */}
                    {hasYearlySet ? (
                      <>
                        {quarterMonths && quarterMonths.length === 3 ? (
                          // Three months view (quarter)
                          quarterMonths.map((m) => (
                            <div key={m} className="relative">
                            <Input
                              type="number"
                              value={taskData.monthly[m]?.value || ""}
                              onChange={(e) =>
                                handleMonthlyChange(
                                  taskIndex,
                                  m,
                                  e.target.value,
                                )
                              }
                              onFocus={(e) => e.target.select()}
                              className={`text-center h-10 pr-8 ${
                                taskData.monthly[m]?.isModified
                                  ? "border-yellow-400 bg-yellow-50"
                                  : isExceeded
                                    ? "border-red-200 bg-red-50"
                                    : "border-gray-200"
                              }`}
                              min="0"
                              step="any"
                              placeholder="0"
                            />
                            {/* Monthly remark popover */}
                            <Popover>
                              <PopoverTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="absolute right-0 top-1/2 -translate-y-1/2 h-6 w-6 p-0">
                                  <MessageSquare
                                    className={`h-4 w-4 ${
                                      taskData.monthly[m]?.remark
                                        ? "text-blue-500"
                                        : "text-gray-300"
                                    }`}
                                  />
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent className="w-80">
                                <div className="space-y-2">
                                  <Label>
                                    {t(
                                      "expectations.remarkFor",
                                      "Remark for",
                                    )}{" "}
                                    {getMonthName(m)} (
                                    {getAmharicMonthName(m)})
                                  </Label>
                                  <Textarea
                                    value={taskData.monthly[m]?.remark || ""}
                                    onChange={(e) =>
                                      handleMonthlyRemarkChange(
                                        taskIndex,
                                        m,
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
                          ))
                        ) : (
                          // All quarters view
                          [1, 2, 3, 4].map((quarter) => (
                            <div
                              key={quarter}
                              className="col-span-4 grid grid-cols-4 gap-1">
                              {Array.from({ length: 3 }, (_, i) => {
                                const m = (quarter - 1) * 3 + i + 1;
                                const monthData = taskData.monthly[m];
                                return (
                                  <div key={m} className="relative">
                                    <Input
                                      type="number"
                                      value={monthData?.value || ""}
                                      onChange={(e) =>
                                        handleMonthlyChange(
                                          taskIndex,
                                          m,
                                          e.target.value,
                                        )
                                      }
                                      onFocus={(e) => e.target.select()}
                                      className={`text-center h-10 pr-8 ${
                                        monthData?.isModified
                                          ? "border-yellow-400 bg-yellow-50"
                                          : isExceeded
                                            ? "border-red-200 bg-red-50"
                                            : "border-gray-200"
                                      }`}
                                      min="0"
                                      step="any"
                                      placeholder="0"
                                    />
                                    {/* Monthly remark popover */}
                                    <Popover>
                                      <PopoverTrigger asChild>
                                        <Button
                                          variant="ghost"
                                          size="icon"
                                          className="absolute right-0 top-1/2 -translate-y-1/2 h-6 w-6 p-0">
                                          <MessageSquare
                                            className={`h-4 w-4 ${
                                              monthData?.remark
                                                ? "text-blue-500"
                                                : "text-gray-300"
                                            }`}
                                          />
                                        </Button>
                                      </PopoverTrigger>
                                      <PopoverContent className="w-80">
                                        <div className="space-y-2">
                                          <Label>
                                            {t(
                                              "expectations.remarkFor",
                                              "Remark for",
                                            )}{" "}
                                            {getMonthName(m)} (
                                            {getAmharicMonthName(m)})
                                          </Label>
                                          <Textarea
                                            value={monthData?.remark || ""}
                                            onChange={(e) =>
                                              handleMonthlyRemarkChange(
                                                taskIndex,
                                                m,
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
                              {/* Quarterly total cell */}
                              <div
                                className={`font-semibold text-center p-2 rounded border ${
                                  isExceeded
                                    ? "bg-red-50 border-red-200 text-red-700"
                                    : "bg-orange-50 border-orange-200"
                                }`}>
                                {calculateQuarterTotal(
                                  taskIndex,
                                  quarter,
                                ).toFixed(1)}
                              </div>
                            </div>
                          ))
                        )}

                        {/* Allocated total */}
                        <div
                          className={`font-bold text-center p-1 rounded border-2 text-xs leading-tight ${
                            isExceeded
                              ? "bg-red-50 border-red-300 text-red-700"
                              : Math.abs(remaining) < 0.01
                                ? "bg-green-50 border-green-200 text-green-700"
                                : "bg-blue-50 border-blue-200 text-blue-700"
                          }`}>
                          <div className="text-sm font-bold">
                            {quarterMonths && quarterMonths.length === 3 
                              ? quarterMonths.reduce((sum, m) => sum + (taskData.monthly[m]?.value || 0), 0).toFixed(1)
                              : monthlyTotal.toFixed(1)}
                          </div>
                          <div className="font-normal opacity-80">
                            {quarterMonths && quarterMonths.length === 3 ? (
                              (() => {
                                const quarterValue = quarterMonths.reduce((sum, m) => sum + (taskData.monthly[m]?.value || 0), 0);
                                return quarterValue > taskData.yearly.value 
                                  ? `+${(quarterValue - taskData.yearly.value).toFixed(1)} over`
                                  : taskData.yearly.value > 0 ? `${(taskData.yearly.value - quarterValue).toFixed(1)} left` : "no target";
                              })()
                            ) : (
                              isExceeded
                                ? `+${(monthlyTotal - taskData.yearly.value).toFixed(1)} over`
                                : Math.abs(remaining) < 0.01
                                  ? "matched"
                                  : `${remaining.toFixed(1)} left`
                            )}
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className={`flex items-center justify-center text-sm text-gray-400 bg-gray-50 rounded border border-dashed border-gray-200 h-10 ${quarterMonths && quarterMonths.length === 3 ? "col-span-4" : "col-span-17"}`}>
                        {t(
                          "expectations.setYearlyFirst",
                          "Set the yearly target above to unlock monthly breakdown",
                        )}
                      </div>
                    )}
                  </div>

                  {/* Allocation summary bar - Only show when not filtering by quarter */}
                  {hasYearlySet && !(quarterMonths && quarterMonths.length === 3) && (
                    <div className="grid grid-cols-20 gap-1 mb-1">
                      <div className="col-span-2" />
                      <div
                        className={`col-span-17 flex items-center gap-3 px-3 py-1 rounded text-xs ${
                          isExceeded
                            ? "bg-red-50 border border-red-200 text-red-700"
                            : "bg-gray-50 text-gray-500"
                        }`}>
                        <span>
                          {t("expectations.yearly", "Yearly")}:{" "}
                          <strong>{taskData.yearly.value.toFixed(1)}</strong>
                        </span>
                        <span className="text-gray-300">|</span>
                        <span>
                          {t("expectations.allocated", "Allocated")}:{" "}
                          <strong>{monthlyTotal.toFixed(1)}</strong>
                        </span>
                        <span className="text-gray-300">|</span>
                        {isExceeded ? (
                          <span className="font-medium">
                            {t("expectations.exceededBy", "Exceeded by")}:{" "}
                            <strong>
                              {(monthlyTotal - taskData.yearly.value).toFixed(
                                1,
                              )}
                            </strong>
                          </span>
                        ) : (
                          <span>
                            {t("expectations.remaining", "Remaining")}:{" "}
                            <strong>{remaining.toFixed(1)}</strong>
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Remark row – yearly remark (always show) */}
                  <div className={`grid gap-1 ${quarterMonths && quarterMonths.length === 3 ? "grid-cols-6" : "grid-cols-20"}`}>
                    <div className={quarterMonths && quarterMonths.length === 3 ? "col-span-1" : "col-span-1"} />
                    <div className={quarterMonths && quarterMonths.length === 3 ? "col-span-4" : "col-span-5"} >
                      <div className="space-y-0.5">
                        <Textarea
                          value={taskData.yearly.remark}
                          onChange={(e) =>
                            handleYearlyRemarkChange(taskIndex, e.target.value)
                          }
                          placeholder={t(
                            "expectations.remarkPlaceholder",
                            "Yearly remark…",
                          )}
                          rows={1}
                          className={`resize-none text-sm min-h-9 ${
                            taskData.yearly.isModified &&
                            taskData.yearly.value > 0 &&
                            !taskData.yearly.remark.trim()
                              ? "border-red-400 bg-red-50 focus-visible:ring-red-400"
                              : taskData.yearly.remark
                                ? "border-blue-200 bg-blue-50"
                                : ""
                          }`}
                        />
                        {taskData.yearly.isModified &&
                          taskData.yearly.value > 0 &&
                          !taskData.yearly.remark.trim() && (
                            <p className="text-xs text-red-500">
                              {t(
                                "expectations.remarkRequired",
                                "Remark required",
                              )}
                            </p>
                          )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Instructions */}
        <div className="mt-4 p-3 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-800">
            <strong>{t("expectations.instructions", "Instructions")}:</strong>{" "}
            {quarterMonths && quarterMonths.length === 3 ? (
              t(
                "expectations.quarterlyInstructions",
                "Enter the expected values for this quarter. Your total allocation for the quarter will be shown compared to the yearly target.",
              )
            ) : (
              t(
                "expectations.instructionsText",
                "Set yearly expectations first, then distribute monthly values. The Total column shows your yearly target. Monthly values should sum to equal the yearly target (green = match, red = mismatch). Click the 💬 icon on any month or quarter to add a remark. Quarterly remarks are local only.",
              )
            )}
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
