// Goals Table (Deputy/Director View - Drill-down from Position)
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/common/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/common/ui/table";
import { Button } from "@/shared/common/ui/button";
import { ChevronRight, ArrowUpDown } from "lucide-react";
import { GoalProgressRow } from "../../../types/okr-reports-v2.types";
import { formatProgress, formatDecimal } from "../../../utils/dashboard-v2-utils";
import { ProgressBadge } from "../shared/ProgressBadge";
import { LocaleName } from "../shared/LocaleName";

interface GoalsTableProps {
  goals: GoalProgressRow[];
  onDrillDown?: (goalId: string) => void;
}

export const GoalsTable = ({ goals, onDrillDown }: GoalsTableProps) => {
  const { t } = useTranslation();
  const [sortField, setSortField] = useState<keyof GoalProgressRow>("goalName");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  const handleSort = (field: keyof GoalProgressRow) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const sortedGoals = [...goals].sort((a, b) => {
    let aVal: any = a[sortField];
    let bVal: any = b[sortField];

    // Handle locale names
    if (sortField === "goalName") {
      aVal = a.goalName?.en || "";
      bVal = b.goalName?.en || "";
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
          {t("dashboard.goals", "Goals")}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>
                  <Button variant="ghost" size="sm" onClick={() => handleSort("goalName")} className="font-semibold">
                    {t("common.goal", "Goal")}
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead className="text-center">
                  <Button variant="ghost" size="sm" onClick={() => handleSort("majorTaskCount")} className="font-semibold">
                    {t("common.majorTasks", "Major Tasks")}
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
                {onDrillDown && (
                  <TableHead className="text-center">{t("common.action", "Action")}</TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedGoals.length > 0 ? (
                sortedGoals.map((goal) => (
                  <TableRow key={goal.goalId} className="hover:bg-gray-50">
                    <TableCell className="font-medium max-w-md">
                      <LocaleName name={goal.goalName} />
                    </TableCell>
                    <TableCell className="text-center">{goal.majorTaskCount}</TableCell>
                    <TableCell className="text-right">{formatDecimal(goal.expectationSum)}</TableCell>
                    <TableCell className="text-right font-semibold">{formatDecimal(goal.achievementSum)}</TableCell>
                    <TableCell className="text-center">
                      <ProgressBadge progress={goal.progress} size="sm" />
                    </TableCell>
                    {onDrillDown && (
                      <TableCell className="text-center">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onDrillDown(goal.goalId)}
                        >
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    )}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={onDrillDown ? 6 : 5} className="text-center text-gray-500 py-8">
                    {t("dashboard.noGoals", "No goals found")}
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
