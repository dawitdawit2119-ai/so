import { useState, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Save, Plus, Trash2 } from "lucide-react";

import { Button } from "@/shared/common/ui/button";
import { Input } from "@/shared/common/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/common/ui/card";
import { Badge } from "@/shared/common/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/shared/common/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/shared/common/ui/form";

import { useExpectationMutations } from "../../hooks/useExpectations";
import { useAchievementMutations } from "../../hooks/useAchievement";
import { Expectation } from "../../services/api/expectationService";
import { useForm } from "react-hook-form";

interface DetailTaskExpectation {
  detailTaskId: string;
  detailTaskName: string;
  yearly: {
    id?: string;
    value: number;
    isModified: boolean;
  };
  monthly: {
    [month: number]: {
      id?: string;
      value: number;
      isModified: boolean;
      achievements: Array<{
        id: string;
        value: number;
        remark: string;
      }>;
    };
  };
}

interface ExpectationAchievementIntegrationProps {
  detailTasks: Array<{
    id: string;
    name: {
      en: string;
      am: string;
    };
  }>;
  existingExpectations: Expectation[];
  existingAchievements?: any[];
  year?: number;
}

export const ExpectationAchievementIntegration = ({
  detailTasks,
  existingExpectations,
  existingAchievements = [],
  year = new Date().getFullYear(),
}: ExpectationAchievementIntegrationProps) => {
  const { t } = useTranslation();
  const { create: createExpectation, update: updateExpectation } = useExpectationMutations();
  const { create: createAchievement, delete: deleteAchievement } = useAchievementMutations();

  // State for expectations
  const [taskExpectations, setTaskExpectations] = useState<DetailTaskExpectation[]>([]);
  const [hasExpectationChanges, setHasExpectationChanges] = useState(false);

  // State for achievement modal
  const [isAchievementModalOpen, setIsAchievementModalOpen] = useState(false);
  const [selectedTaskMonth, setSelectedTaskMonth] = useState<{
    taskIndex: number;
    month: number;
  } | null>(null);

  const form = useForm({
    defaultValues: {
      value: 0,
      remark: "",
    },
  });

  // Initialize data structure
  useEffect(() => {
    const initialData: DetailTaskExpectation[] = detailTasks.map((task) => ({
      detailTaskId: task.id,
      detailTaskName: `${task.name?.en || "Unknown"} (${task.name?.am || "Unknown"})`,
      yearly: {
        value: 0,
        isModified: false,
      },
      monthly: Array.from({ length: 12 }, (_, i) => i + 1).reduce(
        (acc, month) => {
          acc[month] = {
            value: 0,
            isModified: false,
            achievements: [],
          };
          return acc;
        },
        {} as {
          [month: number]: {
            id?: string;
            value: number;
            isModified: boolean;
            achievements: Array<{ id: string; value: number; remark: string }>;
          };
        }
      ),
    }));

    // Load existing expectations - handle both yearly and monthly
    existingExpectations.forEach((expectation: Expectation) => {
      if (expectation.year === year) {
        const taskIndex = initialData.findIndex(
          (task) => task.detailTaskId === expectation.detailTaskId
        );

        if (taskIndex !== -1) {
          if (expectation.timeframe === "yearly" && !expectation.parentId) {
            // This is a yearly expectation (no parent)
            initialData[taskIndex].yearly = {
              id: expectation.id,
              value: expectation.expectedValue,
              isModified: false,
            };
          } else if (expectation.timeframe === "monthly" && expectation.month) {
            // This is a monthly expectation
            initialData[taskIndex].monthly[expectation.month] = {
              id: expectation.id,
              value: expectation.expectedValue,
              isModified: false,
              achievements: [],
            };
          }
        }
      }
    });

    // Load existing achievements - match by expectation ID
    existingAchievements.forEach((achievement: any) => {
      // Find the expectation that this achievement belongs to
      const relatedExpectation = existingExpectations.find(
        (exp) => exp.id === achievement.expectationId
      );

      if (relatedExpectation) {
        const taskIndex = initialData.findIndex(
          (task) => task.detailTaskId === relatedExpectation.detailTaskId
        );

        if (taskIndex !== -1 && relatedExpectation.month) {
          const month = relatedExpectation.month;
          if (initialData[taskIndex].monthly[month]) {
            initialData[taskIndex].monthly[month].achievements.push({
              id: achievement.id,
              value: achievement.value,
              remark: achievement.remark || "",
            });
          }
        }
      }
    });

    setTaskExpectations(initialData);
  }, [detailTasks, existingExpectations, existingAchievements, year]);

  const handleYearlyChange = (taskIndex: number, value: string) => {
    const numValue = Math.max(0, parseFloat(value) || 0);
    const newData = [...taskExpectations];
    newData[taskIndex].yearly = {
      ...newData[taskIndex].yearly,
      value: numValue,
      isModified: true,
    };
    setTaskExpectations(newData);
    setHasExpectationChanges(true);
  };

  const handleMonthlyChange = (
    taskIndex: number,
    month: number,
    value: string
  ) => {
    const numValue = Math.max(0, parseFloat(value) || 0);
    const newData = [...taskExpectations];
    newData[taskIndex].monthly[month] = {
      ...newData[taskIndex].monthly[month],
      value: numValue,
      isModified: true,
    };
    setTaskExpectations(newData);
    setHasExpectationChanges(true);
  };

  const calculateMonthlyTotal = (taskIndex: number) => {
    return Object.values(taskExpectations[taskIndex]?.monthly || {}).reduce(
      (sum, month) => sum + month.value,
      0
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

  const calculateAchievementTotal = (taskIndex: number, month: number) => {
    return taskExpectations[taskIndex]?.monthly[month]?.achievements.reduce(
      (sum, ach) => sum + ach.value,
      0
    ) || 0;
  };

  const handleSaveExpectations = async () => {
    try {
      await Promise.all(
        taskExpectations.map(async (taskData) => {
          let yearlyId = taskData.yearly.id;

          // Step 1: save yearly first so its ID is available for monthly parentId
          if (taskData.yearly.isModified) {
            if (yearlyId) {
              await updateExpectation.mutateAsync({
                id: yearlyId,
                detailTaskId: taskData.detailTaskId,
                timeframe: "yearly" as const,
                year,
                expectedValue: taskData.yearly.value,
              });
            } else if (taskData.yearly.value > 0) {
              const result = await createExpectation.mutateAsync({
                detailTaskId: taskData.detailTaskId,
                timeframe: "yearly" as const,
                year,
                expectedValue: taskData.yearly.value,
              });
              yearlyId = (result as { id: string }).id;
            }
          }

          // Step 2: save monthly with parentId = yearly ID
          await Promise.all(
            Object.entries(taskData.monthly)
              .filter(([, monthData]) => monthData.isModified)
              .map(async ([month, monthData]) => {
                const monthlyPayload = {
                  detailTaskId: taskData.detailTaskId,
                  timeframe: "monthly" as const,
                  year,
                  month: parseInt(month),
                  expectedValue: monthData.value,
                  ...(yearlyId && { parentId: yearlyId }),
                };

                if (monthData.id) {
                  await updateExpectation.mutateAsync({ id: monthData.id, ...monthlyPayload });
                } else if (monthData.value > 0) {
                  await createExpectation.mutateAsync(monthlyPayload);
                }
              }),
          );
        }),
      );

      setHasExpectationChanges(false);
      const newData = taskExpectations.map((task) => ({
        ...task,
        yearly: { ...task.yearly, isModified: false },
        monthly: Object.fromEntries(
          Object.entries(task.monthly).map(([month, data]) => [
            month,
            { ...data, isModified: false },
          ])
        ),
      }));
      setTaskExpectations(newData);
    } catch (error: unknown) {
      console.error("Error saving expectations:", error);
    }
  };

  const handleAddAchievement = (taskIndex: number, month: number) => {
    setSelectedTaskMonth({ taskIndex, month });
    form.reset({ value: 0, remark: "" });
    setIsAchievementModalOpen(true);
  };

  const handleSaveAchievement = async (values: any) => {
    if (!selectedTaskMonth) return;

    const { taskIndex, month } = selectedTaskMonth;
    const expectationId = taskExpectations[taskIndex].monthly[month].id;

    if (!expectationId) {
      alert("Please save the expectation first before adding achievements");
      return;
    }

    try {
      await createAchievement.mutateAsync({
        value: values.value,
        expectationId,
        remark: values.remark,
      });

      setIsAchievementModalOpen(false);
      form.reset();
      setSelectedTaskMonth(null);
    } catch (error) {
      console.error("Error saving achievement:", error);
    }
  };

  const handleDeleteAchievement = async (achievementId: string) => {
    if (confirm("Are you sure you want to delete this achievement?")) {
      try {
        await deleteAchievement.mutateAsync(achievementId);
      } catch (error) {
        console.error("Error deleting achievement:", error);
      }
    }
  };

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

  if (detailTasks.length === 0) {
    return (
      <Card>
        <CardContent className="text-center py-12">
          <p className="text-gray-500">
            {t("expectations.noExpectations", "No expectations found for this plan year")}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className="w-full">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg">
                {t("expectations.title", "Expectations & Achievements")} - {year}
              </CardTitle>
            </div>
            <div className="flex items-center gap-2">
              {hasExpectationChanges && (
                <Badge variant="outline" className="bg-yellow-50 text-yellow-700">
                  {t("expectations.unsavedChanges", "Unsaved Changes")}
                </Badge>
              )}
              <Button
                onClick={handleSaveExpectations}
                disabled={!hasExpectationChanges || createExpectation.isPending || updateExpectation.isPending}
                className="bg-primary hover:bg-primary-700"
              >
                <Save className="w-4 h-4 mr-2" />
                {t("common.save", "Save")}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <div className="min-w-[1800px]">
              {/* Column Headers Row */}
              <div className="grid grid-cols-22 gap-1 mb-2">
                <div className="font-semibold text-center p-2 bg-gray-100 rounded">
                  {t("expectations.detailTask", "Detail Task")}
                </div>
                <div className="font-semibold text-center p-2 bg-purple-100 rounded">
                  {t("expectations.yearly", "Yearly")}
                </div>
                {/* Month headers */}
                {Array.from({ length: 12 }, (_, i) => {
                  const month = i + 1;
                  return (
                    <div
                      key={month}
                      className="text-xs font-medium text-center p-1 bg-blue-50 rounded"
                    >
                      <div>{getMonthName(month)}</div>
                      <div className="text-gray-500">{getAmharicMonthName(month)}</div>
                    </div>
                  );
                })}
                <div className="font-semibold text-center p-2 bg-green-100 rounded">
                  {t("expectations.total", "Total")}
                </div>
              </div>

              {/* Data Rows */}
              {taskExpectations.map((taskData, taskIndex) => (
                <div key={taskData.detailTaskId}>
                  {/* Expectation Row */}
                  <div className="grid grid-cols-22 gap-1 mb-1 bg-gray-50 p-1 rounded">
                    <div className="font-medium text-sm p-2 bg-gray-100 rounded truncate">
                      {taskData.detailTaskName}
                    </div>

                    <Input
                      type="number"
                      value={taskData.yearly.value}
                      onChange={(e) => handleYearlyChange(taskIndex, e.target.value)}
                      className={`text-center h-10 text-xs ${
                        taskData.yearly.isModified
                          ? "border-yellow-400 bg-yellow-50"
                          : "border-purple-200 bg-purple-50"
                      }`}
                      min="0"
                      step="0.1"
                      placeholder="0"
                    />

                    {Array.from({ length: 12 }, (_, i) => {
                      const month = i + 1;
                      return (
                        <Input
                          key={month}
                          type="number"
                          value={taskData.monthly[month]?.value || 0}
                          onChange={(e) =>
                            handleMonthlyChange(taskIndex, month, e.target.value)
                          }
                          className={`text-center h-10 text-xs ${
                            taskData.monthly[month]?.isModified
                              ? "border-yellow-400 bg-yellow-50"
                              : "border-gray-200"
                          }`}
                          min="0"
                          step="0.1"
                          placeholder="0"
                        />
                      );
                    })}

                    <div className="font-bold text-center p-2 rounded border-2 bg-green-50 border-green-200 text-primary-700 text-xs">
                      {taskData.yearly.value.toFixed(1)}
                    </div>
                  </div>

                  {/* Achievement Rows */}
                  {Array.from({ length: 12 }, (_, i) => {
                    const month = i + 1;
                    const achievements = taskData.monthly[month]?.achievements || [];
                    const totalAchievement = calculateAchievementTotal(taskIndex, month);

                    return (
                      <div key={`ach-${month}`} className="ml-4 mb-1">
                        {achievements.map((ach, achIndex) => (
                          <div
                            key={ach.id}
                            className="grid grid-cols-22 gap-1 mb-1 bg-blue-50 p-1 rounded text-xs"
                          >
                            <div className="p-2 text-gray-600">
                              {achIndex === 0 ? "Achievement" : ""}
                            </div>
                            <div className="p-2 text-gray-600">{ach.value}</div>
                            {Array.from({ length: 12 }, (_, j) => (
                              <div
                                key={j}
                                className="p-2 text-gray-600"
                              >
                                {j === month - 1 ? ach.value : ""}
                              </div>
                            ))}
                            <div className="p-2 flex items-center justify-between">
                              <span>{ach.remark}</span>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteAchievement(ach.id)}
                                className="h-6 w-6 p-0"
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                        ))}

                        {/* Add Achievement Button */}
                        <div className="grid grid-cols-22 gap-1 mb-1">
                          <div></div>
                          <div></div>
                          {Array.from({ length: 12 }, (_, j) => (
                            <div key={j}>
                              {j === month - 1 && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleAddAchievement(taskIndex, month)}
                                  className="w-full h-8 text-xs"
                                >
                                  <Plus className="w-3 h-3 mr-1" />
                                  Add
                                </Button>
                              )}
                            </div>
                          ))}
                          <div className="p-2 text-xs font-medium text-blue-600">
                            Total: {totalAchievement.toFixed(1)}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* Instructions */}
          <div className="mt-4 p-3 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>{t("expectations.instructions", "Instructions")}:</strong> Set
              yearly expectations first, then distribute monthly values. Use the "Add"
              button to record achievements against each month's expectation.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Achievement Modal */}
      <Dialog open={isAchievementModalOpen} onOpenChange={setIsAchievementModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("achievement.addAchievement", "Add Achievement")}</DialogTitle>
            <DialogDescription>
              {selectedTaskMonth &&
                `${taskExpectations[selectedTaskMonth.taskIndex]?.detailTaskName} - ${getMonthName(
                  selectedTaskMonth.month
                )}`}
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(handleSaveAchievement)}
              className="space-y-4"
            >
              <FormField
                control={form.control}
                name="value"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("achievement.value", "Value")}</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.1"
                        min="0"
                        placeholder="0"
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="remark"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("achievement.remark", "Remark")}</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Optional remark"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsAchievementModalOpen(false)}
                >
                  {t("common.cancel", "Cancel")}
                </Button>
                <Button
                  type="submit"
                  className="bg-primary hover:bg-primary-700"
                  disabled={createAchievement.isPending}
                >
                  {t("common.save", "Save")}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  );
};
