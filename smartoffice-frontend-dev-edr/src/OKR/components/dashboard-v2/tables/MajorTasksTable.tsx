// Major Tasks Table (Deputy/Director View - Drill-down from Goal)
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/common/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/common/ui/table";
import { Button } from "@/shared/common/ui/button";
import { ArrowUpDown } from "lucide-react";
import { MajorTaskProgressRow } from "../../../types/okr-reports-v2.types";
import { formatProgress, formatDecimal } from "../../../utils/dashboard-v2-utils";
import { ProgressBadge } from "../shared/ProgressBadge";
import { LocaleName } from "../shared/LocaleName";

interface MajorTasksTableProps {
  majorTasks: MajorTaskProgressRow[];
}

export const MajorTasksTable = ({ majorTasks }: MajorTasksTableProps) => {
  const { t } = useTranslation();
  const [sortField, setSortField] = useState<keyof MajorTaskProgressRow>("majorTaskName");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  const handleSort = (field: keyof MajorTaskProgressRow) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const sortedTasks = [...majorTasks].sort((a, b) => {
    let aVal: any = a[sortField];
    let bVal: any = b[sortField];

    // Handle locale names
    if (sortField === "majorTaskName" || sortField === "goalName") {
      const fieldName = sortField as "majorTaskName" | "goalName";
      aVal = a[fieldName]?.en || "";
      bVal = b[fieldName]?.en || "";
    }

    // Handle numeric strings
    if (typeof aVal === "string" && !isNaN(parseFloat(aVal))) {
      aVal = parseFloat(aVal);
      bVal = parseFloat(bVal);
    }

    if (sortOrder === "asc") {
      return aVal > bVal ? 1 : -1;
    }
    return aVal < bVal ? 1 : -1;
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">
          {t("dashboard.majorTasks", "Major Tasks")}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>
                  <Button variant="ghost" size="sm" onClick={() => handleSort("majorTaskName")} className="font-semibold">
                    {t("common.majorTask", "Major Task")}
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead>
                  <Button variant="ghost" size="sm" onClick={() => handleSort("goalName")} className="font-semibold">
                    {t("common.goal", "Goal")}
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead className="text-center">
                  <Button variant="ghost" size="sm" onClick={() => handleSort("detailTaskCount")} className="font-semibold">
                    {t("common.detailTasks", "Detail Tasks")}
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead className="text-right">
                  <Button variant="ghost" size="sm" onClick={() => handleSort("expectationSum")} className="font-semibold">
                    {t("common.expectation", "Expectation")}
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead className="text-right">
                  <Button variant="ghost" size="sm" onClick={() => handleSort("achievementSum")} className="font-semibold">
                    {t("common.achievement", "Achievement")}
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead className="text-center">
                  <Button variant="ghost" size="sm" onClick={() => handleSort("progress")} className="font-semibold">
                    {t("common.progress", "Progress")}
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedTasks.length > 0 ? (
                sortedTasks.map((task) => (
                  <TableRow key={task.majorTaskId} className="hover:bg-gray-50">
                    <TableCell className="font-medium max-w-md">
                      <LocaleName name={task.majorTaskName} />
                    </TableCell>
                    <TableCell className="max-w-xs text-sm text-gray-600">
                      <LocaleName name={task.goalName} />
                    </TableCell>
                    <TableCell className="text-center">{task.detailTaskCount}</TableCell>
                    <TableCell className="text-right">{formatDecimal(task.expectationSum)}</TableCell>
                    <TableCell className="text-right font-semibold">{formatDecimal(task.achievementSum)}</TableCell>
                    <TableCell className="text-center">
                      <ProgressBadge progress={task.progress} size="sm" />
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-gray-500 py-8">
                    {t("dashboard.noMajorTasks", "No major tasks found")}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
};
