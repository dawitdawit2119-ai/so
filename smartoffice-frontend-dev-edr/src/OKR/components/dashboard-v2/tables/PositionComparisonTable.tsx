// Position Comparison Table (Deputy/Director View)
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/common/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/common/ui/table";
import { Button } from "@/shared/common/ui/button";
import { ChevronRight, ArrowUpDown } from "lucide-react";
import { PositionProgressRow } from "../../../types/okr-reports-v2.types";
import { formatProgress, formatDecimal, getPositionTypeLabel } from "../../../utils/dashboard-v2-utils";
import { ProgressBadge } from "../shared/ProgressBadge";
import { LocaleName } from "../shared/LocaleName";

interface PositionComparisonTableProps {
  positions: PositionProgressRow[];
  onDrillDown: (positionId: string) => void;
}

export const PositionComparisonTable = ({ positions, onDrillDown }: PositionComparisonTableProps) => {
  const { t } = useTranslation();
  const [sortField, setSortField] = useState<keyof PositionProgressRow>("positionName");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  const handleSort = (field: keyof PositionProgressRow) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const sortedPositions = [...positions].sort((a, b) => {
    let aVal: any = a[sortField];
    let bVal: any = b[sortField];

    // Handle locale names
    if (sortField === "positionName") {
      aVal = a.positionName?.en || "";
      bVal = b.positionName?.en || "";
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
          {t("dashboard.positionComparison", "Position Comparison")}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>
                  <Button variant="ghost" size="sm" onClick={() => handleSort("positionName")} className="font-semibold">
                    {t("common.position", "Position")}
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead>
                  <Button variant="ghost" size="sm" onClick={() => handleSort("positionTypeKey")} className="font-semibold">
                    {t("common.type", "Type")}
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead className="text-center">
                  <Button variant="ghost" size="sm" onClick={() => handleSort("goalCount")} className="font-semibold">
                    {t("common.goals", "Goals")}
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
                <TableHead className="text-center">{t("common.action", "Action")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedPositions.length > 0 ? (
                sortedPositions.map((position) => (
                  <TableRow key={position.positionId} className="hover:bg-gray-50 cursor-pointer">
                    <TableCell className="font-medium">
                      <LocaleName name={position.positionName} />
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-gray-600">
                        {getPositionTypeLabel(position.positionTypeKey)}
                      </span>
                    </TableCell>
                    <TableCell className="text-center">{position.goalCount}</TableCell>
                    <TableCell className="text-right">{formatDecimal(position.expectationSum)}</TableCell>
                    <TableCell className="text-right font-semibold">{formatDecimal(position.achievementSum)}</TableCell>
                    <TableCell className="text-center">
                      <ProgressBadge progress={position.progress} size="sm" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onDrillDown(position.positionId)}
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-gray-500 py-8">
                    {t("dashboard.noPositions", "No positions found")}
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
