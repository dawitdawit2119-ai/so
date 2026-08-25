import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Users, Calendar, ChevronDown, ChevronRight } from "lucide-react";
import { useState } from "react";

import { WeeklyEmployeeExpectationsTable } from "../components/employee-expectations/WeeklyEmployeeExpectationsTable";
import { useEmployeeExpectationsByPlanYear } from "../hooks/useEmployeeExpectations";
import { useDetailTasksByPlanYear } from "../hooks/useDetailTasks";
import { usePageAccessLog } from "../hooks/usePageAccessLog";
import { EPositionTypeKey } from "@/shared/dto/user/meDto";
import { usePlanYear } from "@/performance-management/hooks/usePlanYear";
import { useAuth } from "@/shared/context/AuthContext";
import { Skeleton } from "@/shared/common/ui/skeleton";
import { Card, CardContent } from "@/shared/common/ui/card";
import { Button } from "@/shared/common/ui/button";
import { Badge } from "@/shared/common/ui/badge";
import { cn } from "@/shared/lib/utils";
import { getMonthName } from "../utils/fiscalPeriod";

const QUARTERS = [
  { id: 1, label: "Q1", months: [1, 2, 3] }, // Jul, Aug, Sep
  { id: 2, label: "Q2", months: [4, 5, 6] }, // Oct, Nov, Dec
  { id: 3, label: "Q3", months: [7, 8, 9] }, // Jan, Feb, Mar
  { id: 4, label: "Q4", months: [10, 11, 12] }, // Apr, May, Jun
];

export const EmployeeExpectationsPage = () => {
  const { yearId } = useParams<{ yearId: string }>();
  const { user, selectedPositionId, loading: authLoading } = useAuth();
  const { t } = useTranslation();
  const [expandedQuarter, setExpandedQuarter] = useState<number | null>(null);
  const [expandedMonth, setExpandedMonth] = useState<number | null>(null);

  usePageAccessLog({
    page: "Expert Expectation",
    roles: ["super_admin", "unit_admin", ""],
    positionTypes: [EPositionTypeKey.EMPLOYEE],
  });

  // Resolve the currently-selected position. selectedPositionId stores either
  // an employeePositionId (own positions) or a position id (delegations).
  const allPositions =
    user?.employee?.flatMap((emp) => emp.positions ?? []) ?? [];
  const activePosition =
    allPositions.find(
      (p) =>
        p.employeePositionId === selectedPositionId ||
        p.id === selectedPositionId,
    ) ?? allPositions[0];

  const currentEmployeePositionId = activePosition?.employeePositionId;
  const parentPositionId = activePosition?.parentPositionId;

  // Debug: Log the user structure to verify the path
  console.log("User structure:", {
    hasUser: !!user,
    hasEmployee: !!user?.employee?.[0],
    hasPositions: !!user?.employee?.[0]?.positions?.[0],
    parentPositionId,
    currentEmployeePositionId,
    fullUserData: user,
  });

  // Use current user's employeePositionId for fetching expectations
  const { data: expectationsResponse, isLoading: expectationsLoading } =
    useEmployeeExpectationsByPlanYear(yearId || "", currentEmployeePositionId);

  const { data: detailTasksResponse, isLoading: tasksLoading } =
    useDetailTasksByPlanYear(yearId || "", currentEmployeePositionId);

  const { data: planYearData, isLoading: planYearLoading } = usePlanYear(
    yearId || "",
  );

  const weeklyExpectations = expectationsResponse?.items || [];
  const allDetailTasks = detailTasksResponse?.items || [];
  const planYearName = planYearData?.data?.year || yearId;
  const planYear = planYearData?.data?.year
    ? Number(planYearData.data.year)
    : new Date().getFullYear();

  const isLoading =
    authLoading || expectationsLoading || tasksLoading || planYearLoading;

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
    if (expandedMonth === month) {
      setExpandedMonth(null);
    } else {
      setExpandedMonth(month);
    }
  };

  // Show loading state
  if (isLoading) {
    return (
      <div className="space-y-6 p-6">
        <div className="flex items-center gap-2">
          <Users className="w-6 h-6" />
          <h1 className="text-2xl font-bold">
            {t("employeeExpectations.title", "Expert Expectation")}
          </h1>
        </div>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-64 w-full" />
          ))}
        </div>
      </div>
    );
  }

  // Show error if no detail tasks found
  if (allDetailTasks.length === 0) {
    return (
      <div className="space-y-6 p-6">
        <div className="flex items-center gap-2">
          <Users className="w-6 h-6" />
          <h1 className="text-2xl font-bold">
            {t("employeeExpectations.title", "Expert Expectation")}
          </h1>
        </div>
        <Card>
          <CardContent className="text-center py-12">
            <Calendar className="w-12 h-12 mx-auto text-gray-400 mb-4" />
            <p className="text-gray-500">
              {t(
                "employeeExpectations.noTasks",
                "No detail tasks found for this plan year",
              )}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show error if no parent position ID found
  if (!parentPositionId) {
    return (
      <div className="space-y-6 p-6">
        <div className="flex items-center gap-2">
          <Users className="w-6 h-6" />
          <h1 className="text-2xl font-bold">
            {t("employeeExpectations.title", "Expert Expectation")}
          </h1>
        </div>
        <Card>
          <CardContent className="text-center py-12">
            <p className="text-red-500">
              {t(
                "employeeExpectations.missingParentId",
                "No team leader assigned. Parent Position ID is required for employee expectations.",
              )}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center gap-2">
        <Users className="w-6 h-6" />
        <h1 className="text-2xl font-bold">
          {t("employeeExpectations.title", "Expert Expectation")}
        </h1>
        <span className="text-gray-500">
          - {t("common.planYear", "Plan Year")}: {planYearName}
        </span>
      </div>

      {/* Nested Quarter/Month/Week Selector */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-6">
          <Calendar className="h-5 w-5 text-green-600" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            {t("expectations.selectQuarterMonth", "Select Quarter and Month")}
          </h2>
        </div>

        {/* Annual Total Card - Display at Top */}
        {(() => {
          const annualTotal = weeklyExpectations
            .filter(exp => exp.timeframe === 'monthly')
            .reduce((sum, exp) => sum + (exp.expectedValue || 0), 0);
          
          return (
            <Card className="mb-6 border-2 border-green-600 bg-gradient-to-r from-green-50 to-white">
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {t("expectations.annualTotal", "Annual Total")}
                  </h3>
                  <div className="text-2xl font-bold text-green-600">
                    {annualTotal.toFixed(1)}
                  </div>
                </div>
              </div>
            </Card>
          );
        })()}

        {/* Quarters Grid */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4">
          {QUARTERS.map((quarter) => {
            // Calculate quarterly total (sum of the three months in this quarter)
            const quarterlyTotal = quarter.months.reduce((sum, month) => {
              const monthExpectation = weeklyExpectations.find(
                exp => exp.timeframe === 'monthly' && exp.month === month
              );
              return sum + (monthExpectation?.expectedValue || 0);
            }, 0);

            return (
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
                  <div className="flex items-center justify-between mb-3">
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
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                    {quarter.months.map((m) => getMonthName(m)).join(", ")}
                  </p>
                  
                  {/* Quarterly Info */}
                  <div className="pt-3 border-t border-green-200">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-600 dark:text-gray-400">Quarterly:</span>
                      <span className="font-semibold text-gray-900 dark:text-white">{quarterlyTotal.toFixed(1)}</span>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Expanded Quarter - Show Months */}
        {expandedQuarter !== null && (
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

        {/* Expanded Month - Show Weekly Table */}
        {expandedMonth !== null && (
          <Card className="mt-6 border-2 border-green-600 bg-white dark:bg-gray-900">
            <div className="p-6">
              <div className="mb-6 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-green-600" />
                  {getMonthName(expandedMonth)} {planYear} -{" "}
                  {t("expectations.weeklyExpectations", "Weekly Expectations")}
                </h3>
                <Badge className="bg-green-600">
                  4 {t("common.weeks", "Weeks")}
                </Badge>
              </div>

              {/* Weekly Expectations Table with Monthly Values */}
              <WeeklyEmployeeExpectationsTable
                detailTasks={allDetailTasks}
                existingExpectations={weeklyExpectations.filter(
                  (exp) => exp.month === expandedMonth || (exp.month === undefined && exp.timeframe !== "monthly")
                )}
                year={planYear}
                month={expandedMonth}
                parentId={parentPositionId || ""}
                employeePositionId={currentEmployeePositionId || ""}
              />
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
                  "Select a quarter above to view and manage monthly expectations"
                )}
              </p>
            </div>
          </Card>
        )}

        {expandedQuarter !== null && expandedMonth === null && (
          <Card className="border-dashed">
            <div className="p-12 text-center">
              <Calendar className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <p className="text-gray-500 dark:text-gray-400">
                {t(
                  "expectations.selectMonthInstruction",
                  "Select a month above to view and manage weekly expectations"
                )}
              </p>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};
