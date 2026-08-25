import { useParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowLeft, Weight, BarChart3, FileText } from "lucide-react";

import { Button } from "@/shared/common/ui/button";
import { Badge } from "@/shared/common/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/common/ui/card";
import { Skeleton } from "@/shared/common/ui/skeleton";

import { useDetailTask } from "../hooks/useDetailTasks";
import { usePlanYear } from "@/performance-management/hooks/usePlanYear";

// Helper function to get localized name
const getLocalizedName = (
  name: { am: string; en: string },
  language: string = "en",
) => {
  return language === "am" ? name.am : name.en;
};

export const DetailTaskViewPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { yearId, taskId } = useParams<{ yearId: string; taskId: string }>();

  const { data: task, isLoading } = useDetailTask(taskId || "");
  const { data: planYearData, isLoading: planYearLoading } = usePlanYear(
    yearId || "",
  );

  // Get the year value from the plan year data
  const yearValue = planYearData?.data?.year || yearId;

  const handleBack = () => {
    navigate(`/objective-management/${yearId}/detail-task`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-50 to-blue-50 p-4 sm:p-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-4 mb-8">
            <Skeleton className="h-10 w-20" />
            <Skeleton className="h-8 w-64" />
          </div>
          <div className="space-y-6">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-40 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-50 to-blue-50 p-4 sm:p-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-4 mb-8">
            <Button variant="outline" onClick={handleBack}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              {t("common.back", "Back")}
            </Button>
          </div>
          <div className="text-center py-12">
            <p className="text-red-600 mb-4">
              {t("detailTask.fetchError", "Failed to fetch detail task")}
            </p>
            <Button onClick={handleBack}>{t("common.back", "Back")}</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-50 to-blue-50 p-4 sm:p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header with Breadcrumb */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
            <span>{t("common.planYear", "Plan Year")}:</span>
            <span className="font-semibold text-gray-900">
              {planYearLoading ? (
                <Skeleton className="h-4 w-16 inline-block" />
              ) : (
                yearValue
              )}
            </span>
            <span className="text-gray-400">/</span>
            <span>{t("common.detailTask", "Detail Task")}</span>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={handleBack}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              {t("common.back", "Back")}
            </Button>
            <div>
              <h1 className="text-3xl font-bold bg-linear-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                {t("detailTask.taskDetails", "Task Details")}
              </h1>
              <p className="text-gray-600 mt-1">
                {getLocalizedName(task.name, "en")}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                {t("detailTask.basicInformation", "Basic Information")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-2">
                    {t("detailTask.nameEnglish", "Task Name (English)")}
                  </label>
                  <p className="text-gray-900 bg-gray-50 p-3 rounded-lg">
                    {getLocalizedName(task.name, "en")}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-2">
                    {t("detailTask.nameAmharic", "Task Name (Amharic)")}
                  </label>
                  <p className="text-gray-900 bg-gray-50 p-3 rounded-lg">
                    {getLocalizedName(task.name, "am")}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-2">
                    {t(
                      "detailTask.descriptionEnglish",
                      "Description (English)",
                    )}
                  </label>
                  <p className="text-gray-900 bg-gray-50 p-3 rounded-lg whitespace-pre-wrap min-h-[80px]">
                    {getLocalizedName(task.description, "en") ||
                      t("common.notAvailable", "Not Available")}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-2">
                    {t(
                      "detailTask.descriptionAmharic",
                      "Description (Amharic)",
                    )}
                  </label>
                  <p className="text-gray-900 bg-gray-50 p-3 rounded-lg whitespace-pre-wrap min-h-[80px]">
                    {getLocalizedName(task.description, "am") ||
                      t("common.notAvailable", "Not Available")}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-2">
                    {t("detailTask.measuredBy", "Measured By")}
                  </label>
                  <Badge variant="outline" className="capitalize">
                    {task.measuredBy
                      ? t(
                          `okrReport.${task.measuredBy === "number" ? "Number" : task.measuredBy === "days" ? "Daily" : task.measuredBy}`,
                          task.measuredBy,
                        )
                      : t("common.notAvailable", "Not Available")}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Weight Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Weight className="h-4 w-4" />
                {t("detailTask.weightInformation", "Weight Information")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="text-center bg-green-50 p-4 rounded-lg">
                  <p className="text-sm font-medium text-primary-700 mb-1">
                    {t("detailTask.weight", "Weight (%)")}
                  </p>
                  <p className="text-3xl font-bold text-primary-600">
                    {task.weight}%
                  </p>
                </div>
                <div className="text-center bg-purple-50 p-4 rounded-lg">
                  <p className="text-sm font-medium text-purple-700 mb-1">
                    {t("detailTask.weightFromPlanYear", "Plan Year Weight (%)")}
                  </p>
                  <p className="text-3xl font-bold text-purple-600">
                    {task.weightFromPlanYear?.toFixed(2) || 0}%
                  </p>
                </div>
                {task.currentWeight && (
                  <div className="text-center bg-blue-50 p-4 rounded-lg">
                    <p className="text-sm font-medium text-blue-700 mb-1">
                      {t("detailTask.currentWeight", "Current Weight (%)")}
                    </p>
                    <p className="text-3xl font-bold text-blue-600">
                      {task.currentWeight}%
                    </p>
                  </div>
                )}
                {task.currentWeightFromPlanYear && (
                  <div className="text-center bg-orange-50 p-4 rounded-lg">
                    <p className="text-sm font-medium text-orange-700 mb-1">
                      {t(
                        "detailTask.currentPlanYearWeight",
                        "Current Plan Year Weight (%)",
                      )}
                    </p>
                    <p className="text-3xl font-bold text-orange-600">
                      {task.currentWeightFromPlanYear.toFixed(2)}%
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Hierarchy Information */}
          {task.majorTask && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4" />
                  {t("detailTask.hierarchy", "Task Hierarchy")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Goal Information */}
                {task.majorTask.goal && (
                  <div>
                    <label className="text-sm font-medium text-blue-700 block mb-3">
                      {t("goals.title", "Goal")}
                    </label>
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <h3 className="font-semibold text-blue-900 mb-2">
                        {getLocalizedName(task.majorTask.goal.name, "en")}
                      </h3>
                      <p className="text-blue-700 mb-3">
                        {getLocalizedName(
                          task.majorTask.goal.description,
                          "en",
                        )}
                      </p>
                      <div className="flex items-center gap-6">
                        <div className="text-center">
                          <p className="text-xs text-blue-600 mb-1">Weight</p>
                          <p className="font-semibold text-blue-800">
                            {task.majorTask.goal.weight}%
                          </p>
                        </div>
                        {task.majorTask.goal.currentWeight && (
                          <div className="text-center">
                            <p className="text-xs text-blue-600 mb-1">
                              Current Weight
                            </p>
                            <p className="font-semibold text-blue-800">
                              {task.majorTask.goal.currentWeight}%
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Major Task Information */}
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-3">
                    {t("detailTask.majorTask", "Major Task")}
                  </label>
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <h3 className="font-semibold text-gray-900 mb-2">
                      {getLocalizedName(task.majorTask.name, "en")}
                    </h3>
                    <p className="text-gray-700 mb-3">
                      {getLocalizedName(task.majorTask.description, "en")}
                    </p>
                    <div className="flex items-center gap-6">
                      <div className="text-center">
                        <p className="text-xs text-gray-600 mb-1">Weight</p>
                        <p className="font-semibold text-gray-800">
                          {task.majorTask.weight}%
                        </p>
                      </div>
                      {task.majorTask.currentWeight && (
                        <div className="text-center">
                          <p className="text-xs text-gray-600 mb-1">
                            Current Weight
                          </p>
                          <p className="font-semibold text-gray-800">
                            {task.majorTask.currentWeight}%
                          </p>
                        </div>
                      )}
                      <div className="text-center">
                        <p className="text-xs text-gray-600 mb-1">
                          Plan Year Weight
                        </p>
                        <p className="font-semibold text-gray-800">
                          {task.majorTask.weightFromPlanYear}%
                        </p>
                      </div>
                      {task.majorTask.currentWeightFromPlanYear && (
                        <div className="text-center">
                          <p className="text-xs text-gray-600 mb-1">
                            Current Plan Year Weight
                          </p>
                          <p className="font-semibold text-gray-800">
                            {task.majorTask.currentWeightFromPlanYear}%
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* OKR Report Details */}
          {task.okrReportDetails && task.okrReportDetails.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  {t("detailTask.reportDetails", "Report Details")} (
                  {task.okrReportDetails.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {task.okrReportDetails.map((report, index) => (
                    <div
                      key={report.id}
                      className="border rounded-lg p-4 bg-gray-50"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-medium text-gray-900">
                          {t("detailTask.report", "Report")} #{index + 1}
                        </h4>
                        <Badge variant="outline" className="capitalize">
                          {report.report.timeframe}
                        </Badge>
                      </div>
                      <div className="mb-3">
                        <p className="text-sm font-medium text-gray-700 mb-2">
                          {t("detailTask.remarks", "Remarks")}:
                        </p>
                        <p className="text-gray-900 bg-white p-3 rounded border whitespace-pre-wrap">
                          {report.remarks}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};
