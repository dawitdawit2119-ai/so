import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Calendar, Users, ChevronDown, ChevronRight } from "lucide-react";
import { useMemo, useState, useEffect } from "react";

import { UnifiedExpectationsTable } from "../components/expectations/UnifiedExpectationsTable";
import { useExpectationsByPlanYearAndEmployee } from "../hooks/useExpectations";
import { useDetailTasksByPlanYear } from "../hooks/useDetailTasks";
import { usePlanYear } from "@/performance-management/hooks/usePlanYear";
import { Skeleton } from "@/shared/common/ui/skeleton";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/common/ui/card";
import { Button } from "@/shared/common/ui/button";
import { Badge } from "@/shared/common/ui/badge";
import { cn } from "@/shared/lib/utils";
import { useAuth } from "@/shared/context/AuthContext";
import { useImmediateChildEmployees } from "../hooks/useEmployees";
import { usePageAccessLog } from "../hooks/usePageAccessLog";
import { EPositionTypeKey } from "@/shared/dto/user/meDto";
import { fetchExpectationsByPlanYearAndEmployee } from "../services/api/expectationService";
import { Expectation } from "../services/api/expectationService";
import { DetailTask } from "../services/api/detailTaskService";
import { fetchDetailTasksByPlanYear } from "../services/api/detailTaskService";
import { getMonthName } from "../utils/fiscalPeriod";

import { Employee } from "../services/api/employeeService";

const QUARTERS = [
  { id: 1, label: "Q1", months: [1, 2, 3] }, // Jul, Aug, Sep
  { id: 2, label: "Q2", months: [4, 5, 6] }, // Oct, Nov, Dec
  { id: 3, label: "Q3", months: [7, 8, 9] }, // Jan, Feb, Mar
  { id: 4, label: "Q4", months: [10, 11, 12] }, // Apr, May, Jun
];

interface ChildData {
  child: Employee;
  expectations: Expectation[];
  detailTasks: DetailTask[];
}

export const ExpectationsPage = () => {
  const { yearId, taskId } = useParams<{ yearId: string; taskId?: string }>();
  const { t } = useTranslation();
  const { user, selectedPositionId, loading: authLoading } = useAuth();
  const [childrenData, setChildrenData] = useState<ChildData[]>([]);
  const [childrenLoading, setChildrenLoading] = useState(false);
  const [expandedQuarter, setExpandedQuarter] = useState<number | null>(null);

  usePageAccessLog({
    page: "Team Leader Expectation",
    roles: ["super_admin", "unit_admin", ""],
    positionTypes: [EPositionTypeKey.TEAM_LEADER, EPositionTypeKey.DIRECTOR],
  });

  const toggleQuarter = (quarterId: number) => {
    if (expandedQuarter === quarterId) {
      setExpandedQuarter(null);
    } else {
      setExpandedQuarter(quarterId);
    }
  };

  // Use the globally-selected position (employeePositionId), falling back
  // to the user's first position if none is selected yet.
  const employeePositionId =
    selectedPositionId ||
    user?.employee?.[0]?.positions?.[0]?.employeePositionId;

  // Fetch immediate children
  const { data: childrenDataResponse } = useImmediateChildEmployees();
  const immediateChildren = useMemo(() => {
    return childrenDataResponse?.items || [];
  }, [childrenDataResponse]);

  const { data: expectationsResponse, isLoading: expectationsLoading } =
    useExpectationsByPlanYearAndEmployee(
      yearId || "",
      employeePositionId || "",
    );
  const { data: detailTasksResponse, isLoading: tasksLoading } =
    useDetailTasksByPlanYear(yearId || "", employeePositionId);
  const { data: planYearData, isLoading: planYearLoading } = usePlanYear(
    yearId || "",
  );

  const expectations = useMemo(() => {
    return expectationsResponse?.items || [];
  }, [expectationsResponse]);

  const allDetailTasks = useMemo(() => {
    return detailTasksResponse?.items || [];
  }, [detailTasksResponse]);

  const planYearName = planYearData?.data?.year || yearId;
  const planYear = planYearData?.data?.year
    ? Number(planYearData.data.year)
    : new Date().getFullYear();

  // Fetch expectations and detail tasks for each immediate child separately
  useEffect(() => {
    if (!yearId || immediateChildren.length === 0) {
      setChildrenData([]);
      return;
    }

    setChildrenLoading(true);
    const fetchAllChildrenData = async () => {
      try {
        const allChildrenData: ChildData[] = [];

        for (const child of immediateChildren) {
          const childEmployeePositionId = child.employeePositions?.[0]?.id;

          if (!childEmployeePositionId) {
            continue;
          }

          console.log(
            `Fetching data for child ${child.id} (${child.name?.en}) with employeePositionId: ${childEmployeePositionId}`,
          );

          try {
            // Fetch expectations for this child
            const expectationsResponse =
              await fetchExpectationsByPlanYearAndEmployee(
                yearId,
                childEmployeePositionId,
              );

            // Fetch detail tasks for this child
            const detailTasksResponse = await fetchDetailTasksByPlanYear(
              yearId,
              { participantId: childEmployeePositionId },
            );

            const childExpectations = expectationsResponse?.items || [];
            const childDetailTasks = detailTasksResponse?.items || [];

            console.log(
              `Child ${child.name?.en}: ${childExpectations.length} expectations, ${childDetailTasks.length} detail tasks`,
            );

            allChildrenData.push({
              child,
              expectations: childExpectations,
              detailTasks: childDetailTasks,
            });
          } catch (error) {
            console.error(`Error fetching data for child ${child.id}:`, error);
          }
        }

        console.log(
          "Total children with data:",
          allChildrenData.length,
          allChildrenData,
        );
        setChildrenData(allChildrenData);
      } catch (error) {
        console.error("Error fetching children data:", error);
        setChildrenData([]);
      } finally {
        setChildrenLoading(false);
      }
    };

    fetchAllChildrenData();
  }, [yearId, immediateChildren]);

  // If taskId is provided, filter to show only that task
  const filteredTasks = taskId
    ? allDetailTasks.filter((task) => task.id === taskId)
    : allDetailTasks;

  const filteredExpectations = taskId
    ? expectations.filter((exp) => exp.detailTaskId === taskId)
    : expectations;

  const isLoading =
    authLoading ||
    expectationsLoading ||
    tasksLoading ||
    planYearLoading ||
    childrenLoading;

  if (isLoading) {
    return (
      <div className="space-y-6 p-6 min-w-0">
        <div className="flex items-center gap-2">
          <Calendar className="w-6 h-6" />
          <h1 className="text-2xl font-bold">
            {t("expectations.title", "Team Leader Expectation")}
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

  // Treat children with zero tasks as "no data" — childrenData can hold entries
  // for children whose API responses came back empty, so checking length alone
  // would render an empty Team Expectations header with nothing under it.
  const childrenWithTasks = childrenData.filter(
    (c) => c.detailTasks.length > 0,
  );

  if (filteredTasks.length === 0 && childrenWithTasks.length === 0) {
    return (
      <div className="space-y-6 p-6 min-w-0">
        <div className="flex items-center gap-2">
          <Calendar className="w-6 h-6" />
          <h1 className="text-2xl font-bold">
            {t("expectations.title", "Team Leader Expectation")}
          </h1>
        </div>
        <Card>
          <CardContent className="text-center py-12">
            <p className="text-gray-500">
              {t(
                "expectations.noExpectations",
                "No detail tasks found for this plan year",
              )}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6 min-w-0">
      <div className="flex items-center gap-2">
        <Calendar className="w-6 h-6" />
        <h1 className="text-2xl font-bold">
          {t("expectations.title", "Team Leader Expectation")}
        </h1>
        <span className="text-gray-500">
          - {t("common.planYear", "Plan Year")}: {planYearName}
        </span>
      </div>

      {/* Quarter/Month Selector */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-6">
          <Calendar className="h-5 w-5 text-green-600" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            {t("expectations.selectQuarter", "Select Quarter")}
          </h2>
        </div>

        {/* Quarters Grid */}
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

        {/* Instruction when nothing selected */}
        {expandedQuarter === null && (
          <Card className="border-dashed mt-6">
            <div className="p-12 text-center">
              <Calendar className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <p className="text-gray-500 dark:text-gray-400">
                {t(
                  "expectations.selectQuarterInstruction",
                  "Select a quarter above to view and manage expectations for that quarter",
                )}
              </p>
            </div>
          </Card>
        )}
      </div>

      {/* User's Expectations - Only show when quarter selected */}
      {expandedQuarter !== null && filteredTasks.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-green-600" />
            {t("expectations.myExpectations", "My Expectations")} - {QUARTERS.find(q => q.id === expandedQuarter)?.label} {planYear}
          </h2>
          <Card className="border-2 border-green-600 bg-white dark:bg-gray-900">
            <div className="p-6">
              <div className="mb-6 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-green-600" />
                  {QUARTERS.find(q => q.id === expandedQuarter)?.label} {planYear} - {t("expectations.quarterlyExpectations", "Quarterly Expectations")}
                </h3>
                <Badge className="bg-green-600">
                  {t("common.quarter", "Quarter")}
                </Badge>
              </div>
              <div className="bg-white rounded-lg border shadow-sm dark:bg-gray-800 dark:border-gray-700 overflow-x-auto">
                <UnifiedExpectationsTable
                  detailTasks={filteredTasks}
                  existingExpectations={filteredExpectations}
                  year={planYear}
                  employeePositionId={employeePositionId}
                  quarterMonths={QUARTERS.find(q => q.id === expandedQuarter)?.months}
                />
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Children's Expectations - Only show when quarter selected */}
      {expandedQuarter !== null && childrenWithTasks.length > 0 && (
        <div className="mt-8 space-y-6">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Users className="w-5 h-5 text-green-600" />
            {t("expectations.teamExpectations", "Team Expectations")} - {QUARTERS.find(q => q.id === expandedQuarter)?.label} {planYear}
          </h2>

          {childrenWithTasks.map((childInfo) => {
            const childFilteredTasks = taskId
              ? childInfo.detailTasks.filter((task) => task.id === taskId)
              : childInfo.detailTasks;

            const childFilteredExpectations = taskId
              ? childInfo.expectations.filter(
                  (exp) => exp.detailTaskId === taskId,
                )
              : childInfo.expectations;

            if (childFilteredTasks.length === 0) {
              return null;
            }

            return (
              <Card key={childInfo.child.id} className="border-2 border-green-600">
                <CardHeader className="bg-gradient-to-r from-green-600 to-green-600 dark:from-green-600 dark:to-green-600">
                  <CardTitle className="text-base text-white">
                    {childInfo.child.name?.en || "Unknown"} ({childInfo.child.name?.am || "Unknown"})
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6 overflow-x-auto">
                  <UnifiedExpectationsTable
                    detailTasks={childFilteredTasks}
                    existingExpectations={childFilteredExpectations}
                    year={planYear}
                    employeePositionId={
                      childInfo.child.employeePositions?.[0]?.id
                    }
                    quarterMonths={QUARTERS.find(q => q.id === expandedQuarter)?.months}
                  />
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
