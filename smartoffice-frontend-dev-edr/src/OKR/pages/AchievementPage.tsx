// pages/AchievementPage.tsx
import { useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { 
  TrendingUp, 
  BarChart3, 
  Calendar, 
  CheckCircle2, 
  AlertCircle,
  Download,
  Settings,
  Clock,
  Target,
  ChevronDown,
  ChevronRight
} from "lucide-react";

import { AchievementTrackingTable } from "../components/Achievement/AchievementTrackingTable";
import { useEmployeeExpectationsByPlanYear } from "../hooks/useEmployeeExpectations";
import { useExpectationsByPlanYearAndEmployee } from "../hooks/useExpectations";
import { useAchievements } from "../hooks/useAchievement";
import { useDetailTasksByPlanYear } from "../hooks/useDetailTasks";
import { usePageAccessLog } from "../hooks/usePageAccessLog";
import { usePlanYear } from "@/performance-management/hooks/usePlanYear";
import { useAuth } from "@/shared/context/AuthContext";
import Loader from "@/record-management/components/Loader/loader";
import { Card, CardContent } from "@/shared/common/ui/card";
import { Button } from "@/shared/common/ui/button";
import { Badge } from "@/shared/common/ui/badge";
import { cn } from "@/shared/lib/utils";
import { getSelectedPositionType } from "@/performance-management/utils/positionTypeUtils";
import { EPositionTypeKey } from "@/shared/dto/user/meDto";
import { EmployeeExpectation } from "../services/api/employeeExpectationService";
import { Expectation } from "../services/api/expectationService";
import { getMonthName, getCurrentFiscalQuarter } from "../utils/fiscalPeriod";

const toTableExpectations = (
  items: EmployeeExpectation[] | Expectation[],
): EmployeeExpectation[] =>
  items.map((item) => ({
    id: item.id,
    detailTaskId: item.detailTaskId,
    parentId: item.parentId ?? undefined,
    timeframe: item.timeframe as EmployeeExpectation["timeframe"],
    year: item.year,
    month: item.month ?? 0,
    week: item.week ?? undefined,
    expectedValue: item.expectedValue,
    remark: (item as EmployeeExpectation).remark ?? undefined,
    overachievementRemark: (item as EmployeeExpectation).overachievementRemark ?? undefined,
    performanceByTimeframe: (item as EmployeeExpectation).performanceByTimeframe ?? undefined,
    overAchievedValues: (item as EmployeeExpectation).overAchievedValues ?? undefined,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
    detailTask: item.detailTask as EmployeeExpectation["detailTask"],
  }));

const QUARTERS = [
  { id: 1, label: "Q1", months: [1, 2, 3] }, // Jul, Aug, Sep
  { id: 2, label: "Q2", months: [4, 5, 6] }, // Oct, Nov, Dec
  { id: 3, label: "Q3", months: [7, 8, 9] }, // Jan, Feb, Mar
  { id: 4, label: "Q4", months: [10, 11, 12] }, // Apr, May, Jun
];

export default function AchievementPage() {
  const { yearId } = useParams<{ yearId: string }>();
  const [searchParams] = useSearchParams();
  const { t } = useTranslation();
  const { user, selectedPositionId } = useAuth();
  const [expandedQuarter, setExpandedQuarter] = useState<number | null>(null);
  const [expandedMonth, setExpandedMonth] = useState<number | null>(null);
  const [activeQuarter, setActiveQuarter] = useState<number>(getCurrentFiscalQuarter());

  usePageAccessLog({
    page: "Achievements",
    roles: ["super_admin", "unit_admin", ""],
    positionTypes: [
      EPositionTypeKey.EMPLOYEE,
      EPositionTypeKey.DIRECTOR,
      EPositionTypeKey.TEAM_LEADER,
    ],
  });

  const toggleQuarter = (quarterId: number) => {
    if (expandedQuarter === quarterId) {
      setExpandedQuarter(null);
      setExpandedMonth(null);
    } else {
      setExpandedQuarter(quarterId);
      setExpandedMonth(null);
    }
  };

  const toggleMonth = (month: number) => {
    setExpandedMonth(month);
  };

  const positionId = searchParams.get("positionId");
  const currentEmployeePositionId =
    selectedPositionId ||
    user?.employee?.[0]?.positions?.[0]?.employeePositionId;
  const activePositionId = positionId || currentEmployeePositionId;

  const userPositionType = getSelectedPositionType(user, selectedPositionId);
  const isDirector = userPositionType === EPositionTypeKey.DIRECTOR;
  const isTeamLeader = userPositionType === EPositionTypeKey.TEAM_LEADER;
  const isMonthlyViewer = isDirector || isTeamLeader;

  const { data: directorExpectationsResponse, isLoading: directorExpLoading } =
    useEmployeeExpectationsByPlanYear(yearId || "", undefined);

  const { data: teamLeaderExpectationsResponse, isLoading: teamLeaderExpLoading } =
    useExpectationsByPlanYearAndEmployee(
      yearId || "",
      activePositionId || "",
    );

  const { data: employeeExpectationsResponse, isLoading: employeeExpLoading } =
    useEmployeeExpectationsByPlanYear(
      yearId || "",
      activePositionId || undefined,
    );

  const expectationsResponse = isDirector
    ? directorExpectationsResponse
    : isTeamLeader
      ? teamLeaderExpectationsResponse
      : employeeExpectationsResponse;

  const expectationsLoading = isDirector
    ? directorExpLoading
    : isTeamLeader
      ? teamLeaderExpLoading
      : employeeExpLoading;

  // Fetch achievements
  const { data: achievementsResponse, isLoading: achievementsLoading } =
    useAchievements(yearId || "");

  // Fetch detail tasks. Directors are usually creators/owners of detail tasks
  // rather than participants, so filtering by their own position returns
  // nothing. Mirror the expectations call: drop the participant filter for
  // directors so they see every task in the plan year. Pass `unscoped: true`
  // so the query still fires when participantId is undefined.
  const { data: detailTasksResponse, isLoading: tasksLoading } =
    useDetailTasksByPlanYear(
      yearId || "",
      isDirector ? undefined : activePositionId || undefined,
      { unscoped: isDirector },
    );

  const { data: planYearData } = usePlanYear(yearId || "");
  const planYear = planYearData?.data?.year
    ? Number(planYearData.data.year)
    : new Date().getFullYear();

  const expectations = toTableExpectations(expectationsResponse?.items || []);
  const achievements = achievementsResponse?.items || [];
  const allDetailTasks = detailTasksResponse?.items || [];

  const isLoading = expectationsLoading || achievementsLoading || tasksLoading;

  // Calculate statistics
  const totalExpectations = expectations.length;
  const totalAchievements = achievements.length;
  const pendingAchievements = totalExpectations - totalAchievements;
  const completionRate = totalExpectations > 0 
    ? Math.round((totalAchievements / totalExpectations) * 100) 
    : 0;

  // Show loading state
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader />
      </div>
    );
  }

  // Main nested Quarter/Month/Week UI for all users
  if (userPositionType === EPositionTypeKey.EMPLOYEE || isMonthlyViewer) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="mx-auto max-w-screen-2xl px-2 sm:px-4 lg:px-6 py-4 sm:py-6">
          {/* Header */}
          <div className="mb-6 sm:mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-green-100 to-emerald-100 rounded-lg shadow-sm">
                  <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 text-green-600" />
                </div>
                <div>
                  <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
                    {t("achievement.title", "Achievement Tracking")}
                  </h1>
                  <p className="text-sm text-gray-600 mt-1">
                    {t(
                      "achievement.subtitle",
                      "Track and manage your achievements against weekly expectations"
                    )}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Nested Quarter/Month/Week Selector - Same as EmployeeExpectationsPage */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-6">
              <Calendar className="h-5 w-5 text-green-600" />
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                {t("expectations.selectQuarterMonth", "Select Quarter and Month")}
              </h2>
            </div>

            {/* Quarters Grid - ALL VISIBLE */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4">
              {QUARTERS.map((quarter) => (
                <Card
                  key={quarter.id}
                  className={cn(
                    "cursor-pointer transition-all duration-200 hover:shadow-md border-2",
                    expandedQuarter === quarter.id
                      ? "border-green-600 bg-green-50 shadow-md"
                      : "border-green-600 hover:border-green-700"
                  )}
                  onClick={() => toggleQuarter(quarter.id)}
                >
                  <div className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {expandedQuarter === quarter.id ? (
                          <ChevronDown className="h-4 w-4 text-green-600" />
                        ) : (
                          <ChevronRight className="h-4 w-4 text-gray-400" />
                        )}
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                          {quarter.label}
                        </h3>
                      </div>
                      <Badge className="bg-green-600 text-white">
                        {quarter.months.length}M
                      </Badge>
                    </div>
                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                      {quarter.months.map((m) => getMonthName(m)).join(", ")}
                    </p>
                  </div>
                </Card>
              ))}
            </div>

            {/* Expanded Quarter - Show Months (EMPLOYEES ONLY) or Table (TEAM LEADERS) */}
            {expandedQuarter !== null && !isTeamLeader && (
              <Card className="mt-6 border-2 border-green-600 bg-white dark:bg-gray-900">
                <div className="p-6">
                  <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-green-600" />
                    {QUARTERS.find((q) => q.id === expandedQuarter)?.label} -{" "}
                    {t("expectations.selectMonth", "Select a Month")}
                  </h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {QUARTERS.find((q) => q.id === expandedQuarter)?.months.map((month) => (
                      <Button
                        key={month}
                        variant={expandedMonth === month ? "default" : "outline"}
                        className={cn(
                          "justify-start h-auto py-3",
                          expandedMonth === month
                            ? "bg-green-600 hover:bg-green-700 text-white"
                            : "hover:bg-white hover:border-green-700"
                        )}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMonth(month);
                        }}
                      >
                        <div className="flex w-full items-center justify-between">
                          <span className="font-medium">{getMonthName(month)}</span>
                          <Badge
                            variant="secondary"
                            className={cn(
                              "ml-2",
                              expandedMonth === month
                                ? "bg-green-500 text-white"
                                : "bg-gray-100 text-gray-600"
                            )}
                          >
                            4W
                          </Badge>
                        </div>
                      </Button>
                    ))}
                  </div>
                </div>
              </Card>
            )}

            {/* Team Leader - Show Monthly Achievement Table Directly after Quarter Selected */}
            {expandedQuarter !== null && isTeamLeader && (
              <Card className="mt-6 border-2 border-green-600 bg-white dark:bg-gray-900">
                <div className="p-6">
                  <div className="mb-6 flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                      <Calendar className="h-5 w-5 text-green-600" />
                      {QUARTERS.find((q) => q.id === expandedQuarter)?.label} {planYear} -{" "}
                      {t("achievement.monthlyTracking", "Monthly Achievement Tracking")}
                    </h3>
                    <Badge className="bg-green-600">
                      {QUARTERS.find((q) => q.id === expandedQuarter)?.months.length} {t("common.months", "Months")}
                    </Badge>
                  </div>

                  {/* Achievement Tracking Table */}
                  <div className="bg-white rounded-lg border shadow-sm dark:bg-gray-800 dark:border-gray-700">
                    <div className="p-4 border-b bg-gradient-to-r from-green-50 to-white dark:from-green-900/20 dark:to-gray-900">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <h2 className="text-base font-semibold text-gray-900 dark:text-white">
                            {t("achievement.trackingTable", "Achievement Tracking")}
                          </h2>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                            {t("achievement.trackingDescription", "Track monthly achievements against expectations")}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                            {allDetailTasks.length} tasks
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <div className="overflow-x-auto">
                      <div className="min-w-[1024px]">
                        <AchievementTrackingTable
                          detailTasks={allDetailTasks}
                          existingExpectations={expectations}
                          existingAchievements={achievements}
                          year={planYear}
                          viewType="monthly"
                          activeQuarter={expandedQuarter}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            )}

            {/* Instruction when nothing selected */}
            {expandedQuarter === null && (
              <Card className="border-dashed mt-6">
                <div className="p-12 text-center">
                  <Calendar className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                  <p className="text-gray-500 dark:text-gray-400">
                    {t(
                      "expectations.selectQuarterInstruction",
                      "Select a quarter above to view and manage achievements"
                    )}
                  </p>
                </div>
              </Card>
            )}

            {expandedQuarter !== null && !isTeamLeader && expandedMonth === null && (
              <Card className="border-dashed">
                <div className="p-12 text-center">
                  <Calendar className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                  <p className="text-gray-500 dark:text-gray-400">
                    {t(
                      "expectations.selectMonthInstruction",
                      "Select a month above to view and manage achievements"
                    )}
                  </p>
                </div>
              </Card>
            )}

            {/* Employee - Expanded Month - Show Achievement Table with 4 Weeks */}
            {expandedMonth !== null && !isTeamLeader && (
              <Card className="mt-6 border-2 border-green-600 bg-white dark:bg-gray-900">
                <div className="p-6">
                  <div className="mb-6 flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                      <Calendar className="h-5 w-5 text-green-600" />
                      {getMonthName(expandedMonth)} {planYear} -{" "}
                      {t("achievement.monthlyTracking", "Achievement Tracking")}
                    </h3>
                    <Badge className="bg-green-600">
                      4 {t("common.weeks", "Weeks")}
                    </Badge>
                  </div>

                  {/* Achievement Tracking Table */}
                  <div className="bg-white rounded-lg border shadow-sm dark:bg-gray-800 dark:border-gray-700">
                    <div className="p-4 border-b bg-gradient-to-r from-green-50 to-white dark:from-green-900/20 dark:to-gray-900">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <h2 className="text-base font-semibold text-gray-900 dark:text-white">
                            {t("achievement.trackingTable", "Achievement Tracking")}
                          </h2>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                            {t("achievement.trackingDescription", "Track achievements for {{month}}", { 
                              month: getMonthName(expandedMonth)
                            })}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                            {allDetailTasks.length} tasks
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <div className="overflow-x-auto">
                      <div className="min-w-[1024px]">
                        <AchievementTrackingTable
                          detailTasks={allDetailTasks}
                          existingExpectations={expectations.filter(
                            (exp) => exp.month === expandedMonth || (exp.month === undefined && exp.timeframe !== "monthly")
                          )}
                          existingAchievements={achievements}
                          year={planYear}
                          viewType="weekly"
                          month={expandedMonth}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Show error if no expectations (only for non-directors)
  if (!isMonthlyViewer && totalExpectations === 0) {
    return (
      <div className="container mx-auto py-6 max-w-7xl px-4">
        <div className="flex items-center gap-3 mb-6">
          <TrendingUp className="w-6 h-6" />
          <h1 className="text-2xl font-bold">
            {t("achievement.title", "Achievement Tracking")}
          </h1>
        </div>
        <Card>
          <CardContent className="text-center py-12">
            <AlertCircle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
            <p className="text-gray-500">
              {t(
                "achievement.noExpectationsMade",
                "No expectations made. Please set up expectations first."
              )}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show error if no tasks (only for non-directors)
  if (!isMonthlyViewer && allDetailTasks.length === 0) {
    return (
      <div className="container mx-auto py-6 max-w-7xl px-4">
        <div className="flex items-center gap-3 mb-6">
          <TrendingUp className="w-6 h-6" />
          <h1 className="text-2xl font-bold">
            {t("achievement.title", "Achievement Tracking")}
          </h1>
        </div>
        <Card>
          <CardContent className="text-center py-12">
            <AlertCircle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
            <p className="text-gray-500">
              {t(
                "achievement.noTasks",
                "No detail tasks found for this plan year. Please set up expectations first."
              )}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-screen-2xl px-2 sm:px-4 lg:px-6 py-4 sm:py-6">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-green-100 to-emerald-100 rounded-lg shadow-sm">
                <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 text-green-600" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
                  {t("achievement.title", "Achievement Tracking")}
                </h1>
                <p className="text-sm text-gray-600 mt-1">
                  {isMonthlyViewer
                    ? t(
                        "achievement.monthlySubtitle",
                        "Track and manage your monthly achievements against goals"
                      )
                    : t(
                        "achievement.subtitle",
                        "Track and manage your achievements against weekly expectations"
                      )}
                </p>
              </div>
            </div>
            
            {/* Action Buttons */}
            <div className="flex gap-2 mt-3 sm:mt-0">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => console.log("Export achievements")}
                className="flex items-center gap-2 border-gray-300"
              >
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline">Export</span>
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => console.log("Open settings")}
                className="flex items-center gap-2 border-gray-300"
              >
                <Settings className="w-4 h-4" />
                <span className="hidden sm:inline">Settings</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Compact Statistics Section */}
        <div className="mb-6 sm:mb-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {/* Expectations Card - More Compact */}
            <Card className="shadow-sm hover:shadow-md transition-shadow duration-200 border-gray-200">
              <CardContent className="p-4 sm:p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs sm:text-sm font-medium text-gray-500 flex items-center gap-1.5 mb-1">
                      <div className="p-1 bg-blue-50 rounded">
                        <Calendar className="w-3 h-3 sm:w-4 sm:h-4 text-blue-600" />
                      </div>
                      <span>{t("achievement.expectations", "Expectations")}</span>
                    </div>
                    <div className="text-xl sm:text-2xl font-bold text-gray-900">{totalExpectations}</div>
                  </div>
                  <Badge variant="outline" className="ml-2 text-xs bg-blue-50 text-blue-700 border-blue-200">
                    Total
                  </Badge>
                </div>
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <div className="text-xs text-gray-500">Weekly average: {Math.round(totalExpectations / 12)}</div>
                </div>
              </CardContent>
            </Card>

            {/* Achievements Card - More Compact */}
            <Card className="shadow-sm hover:shadow-md transition-shadow duration-200 border-gray-200">
              <CardContent className="p-4 sm:p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs sm:text-sm font-medium text-gray-500 flex items-center gap-1.5 mb-1">
                      <div className="p-1 bg-green-50 rounded">
                        <CheckCircle2 className="w-3 h-3 sm:w-4 sm:h-4 text-green-600" />
                      </div>
                      <span>{t("achievement.achievements", "Achievements")}</span>
                    </div>
                    <div className="text-xl sm:text-2xl font-bold text-gray-900">{totalAchievements}</div>
                  </div>
                  <Badge variant="outline" className="ml-2 text-xs bg-green-50 text-green-700 border-green-200">
                    Completed
                  </Badge>
                </div>
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <div className="text-xs text-gray-500">Rate: {completionRate}%</div>
                </div>
              </CardContent>
            </Card>

            {/* Completion Rate Card - More Compact */}
            <Card className="shadow-sm hover:shadow-md transition-shadow duration-200 border-gray-200">
              <CardContent className="p-4 sm:p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs sm:text-sm font-medium text-gray-500 flex items-center gap-1.5 mb-1">
                      <div className="p-1 bg-green-50 rounded">
                        <BarChart3 className="w-3 h-3 sm:w-4 sm:h-4 text-green-600" />
                      </div>
                      <span>{t("achievement.completion", "Completion")}</span>
                    </div>
                    <div className="text-xl sm:text-2xl font-bold text-gray-900">{completionRate}%</div>
                  </div>
                  <div className="w-10 h-10 flex items-center justify-center">
                    <div className="relative">
                      <svg className="w-10 h-10" viewBox="0 0 36 36">
                        <path
                          d="M18 2.0845
                            a 15.9155 15.9155 0 0 1 0 31.831
                            a 15.9155 15.9155 0 0 1 0 -31.831"
                          fill="none"
                          stroke="#E5E7EB"
                          strokeWidth="3"
                        />
                        <path
                          d="M18 2.0845
                            a 15.9155 15.9155 0 0 1 0 31.831
                            a 15.9155 15.9155 0 0 1 0 -31.831"
                          fill="none"
                          stroke={completionRate >= 75 ? "#10B981" : completionRate >= 50 ? "#F59E0B" : "#EF4444"}
                          strokeWidth="3"
                          strokeDasharray={`${completionRate}, 100`}
                        />
                      </svg>
                      <span className="absolute inset-0 flex items-center justify-center text-xs font-bold">
                        {completionRate}%
                      </span>
                    </div>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <div className="text-xs text-gray-500">
                    {completionRate >= 75 ? "Excellent" : completionRate >= 50 ? "Good" : "Needs improvement"}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Pending Achievements Card - More Compact */}
            <Card className="shadow-sm hover:shadow-md transition-shadow duration-200 border-gray-200">
              <CardContent className="p-4 sm:p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs sm:text-sm font-medium text-gray-500 flex items-center gap-1.5 mb-1">
                      <div className="p-1 bg-orange-50 rounded">
                        <Clock className="w-3 h-3 sm:w-4 sm:h-4 text-orange-600" />
                      </div>
                      <span>{t("achievement.pending", "Pending")}</span>
                    </div>
                    <div className="text-xl sm:text-2xl font-bold text-gray-900">{pendingAchievements}</div>
                  </div>
                  <Badge variant="outline" className="ml-2 text-xs bg-orange-50 text-orange-700 border-orange-200">
                    Remaining
                  </Badge>
                </div>
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <div className="text-xs text-gray-500">
                    {pendingAchievements > 0 ? `${pendingAchievements} to complete` : "All done!"}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Stats Summary - Optional mini summary */}
          <div className="mt-4 hidden sm:block">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                  <span className="text-gray-600">Expectations: {totalExpectations}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-green-500"></div>
                  <span className="text-gray-600">Achievements: {totalAchievements}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-purple-500"></div>
                  <span className="text-gray-600">Completion: {completionRate}%</span>
                </div>
              </div>
              <div className="text-xs text-gray-500">
                Updated just now
              </div>
            </div>
          </div>
        </div>

        {/* Achievement Tracking Table */}
        <div className="bg-white rounded-lg border shadow-sm">
          <div className="p-4 border-b bg-gradient-to-r from-gray-50 to-white">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {t("achievement.trackingTable", "Achievement Tracking")}
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  {t("achievement.trackingDescription", "Weekly progress tracking and achievement details")}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="bg-blue-50 text-blue-700">
                  {allDetailTasks.length} tasks
                </Badge>
                <Badge variant="outline" className="bg-green-50 text-primary-700">
                  {expectations.length} expectations
                </Badge>
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <div className="min-w-[1024px]">
              <AchievementTrackingTable
                detailTasks={allDetailTasks}
                existingExpectations={expectations}
                existingAchievements={achievements}
                year={planYear}
                viewType={isTeamLeader ? "monthly" : "weekly"}
                activeQuarter={activeQuarter}
              />
            </div>
          </div>
        </div>

        {/* Mobile Stats Summary */}
        <div className="sm:hidden mt-4">
          <Card className="shadow-sm">
            <CardContent className="p-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="text-center">
                  <div className="text-lg font-bold text-blue-600">{totalExpectations}</div>
                  <div className="text-xs text-gray-500">Expectations</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-primary-600">{totalAchievements}</div>
                  <div className="text-xs text-gray-500">Achievements</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-purple-600">{completionRate}%</div>
                  <div className="text-xs text-gray-500">Completion</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-orange-600">{pendingAchievements}</div>
                  <div className="text-xs text-gray-500">Pending</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}