// Employee Comparison Table (Team Lead View)
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/common/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/common/ui/table";
import { Button } from "@/shared/common/ui/button";
import { ChevronRight, ArrowUpDown } from "lucide-react";
import { EmployeeProgressRow } from "../../../types/okr-reports-v2.types";
import { formatProgress, formatDecimal } from "../../../utils/dashboard-v2-utils";
import { ProgressBadge } from "../shared/ProgressBadge";
import { LocaleName } from "../shared/LocaleName";

interface EmployeeComparisonTableProps {
  employees: EmployeeProgressRow[];
  onDrillDown?: (employeeId: string) => void;
}

export const EmployeeComparisonTable = ({ employees, onDrillDown }: EmployeeComparisonTableProps) => {
  const { t } = useTranslation();
  const [sortField, setSortField] = useState<keyof EmployeeProgressRow>("employeeName");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  const handleSort = (field: keyof EmployeeProgressRow) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const sortedEmployees = [...employees].sort((a, b) => {
    let aVal: any = a[sortField];
    let bVal: any = b[sortField];

    // Handle locale names
    if (sortField === "employeeName") {
      aVal = a.employeeName?.en || "";
      bVal = b.employeeName?.en || "";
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
          {t("dashboard.employeeComparison", "Employee Comparison")}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>
                  <Button variant="ghost" size="sm" onClick={() => handleSort("employeeName")} className="font-semibold">
                    {t("common.employee", "Employee")}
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
                {onDrillDown && (
                  <TableHead className="text-center">{t("common.action", "Action")}</TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedEmployees.length > 0 ? (
                sortedEmployees.map((employee) => (
                  <TableRow key={employee.employeeId} className="hover:bg-gray-50 cursor-pointer">
                    <TableCell className="font-medium">
                      <LocaleName name={employee.employeeName} />
                    </TableCell>
                    <TableCell className="text-center">{employee.detailTaskCount}</TableCell>
                    <TableCell className="text-right">{formatDecimal(employee.expectationSum)}</TableCell>
                    <TableCell className="text-right font-semibold">{formatDecimal(employee.achievementSum)}</TableCell>
                    <TableCell className="text-center">
                      <ProgressBadge progress={employee.progress} size="sm" />
                    </TableCell>
                    {onDrillDown && (
                      <TableCell className="text-center">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onDrillDown(employee.employeeId)}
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
                    {t("dashboard.noEmployees", "No employees found")}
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
