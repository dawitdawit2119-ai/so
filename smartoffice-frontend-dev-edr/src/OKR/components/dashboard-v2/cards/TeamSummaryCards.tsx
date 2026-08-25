// Team Summary Cards (Team Lead View)
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/common/ui/card";
import { TrendingUp, Users, CheckSquare } from "lucide-react";
import { useTranslation } from "react-i18next";
import { TeamSummary } from "../../../types/okr-reports-v2.types";
import { formatProgress } from "../../../utils/dashboard-v2-utils";
import { ProgressBadge } from "../shared/ProgressBadge";

interface TeamSummaryCardsProps {
  summary: TeamSummary;
}

export const TeamSummaryCards = ({ summary }: TeamSummaryCardsProps) => {
  const { t } = useTranslation();

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Overall Progress */}
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
            <div className="p-2 bg-blue-50 rounded-lg">
              <TrendingUp className="w-4 h-4 text-blue-600" />
            </div>
            {t("dashboard.teamProgress", "Team Progress")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-end justify-between">
            <div className="text-3xl font-bold text-gray-900">
              {formatProgress(summary.overallProgressPercent)}
            </div>
            <ProgressBadge progress={summary.overallProgressPercent} size="sm" />
          </div>
        </CardContent>
      </Card>

      {/* Average Employee Progress */}
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
            <div className="p-2 bg-green-50 rounded-lg">
              <Users className="w-4 h-4 text-green-600" />
            </div>
            {t("dashboard.avgEmployeeProgress", "Avg Employee Progress")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-end justify-between">
            <div className="text-3xl font-bold text-gray-900">
              {formatProgress(summary.averageEmployeeProgressPercent)}
            </div>
            <div className="text-xs text-gray-500">
              {summary.totalEmployeeCount} {t("dashboard.employees", "employees")}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Total Detail Tasks */}
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
            <div className="p-2 bg-amber-50 rounded-lg">
              <CheckSquare className="w-4 h-4 text-amber-600" />
            </div>
            {t("dashboard.totalTasks", "Total Tasks")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-gray-900">{summary.totalDetailTaskCount}</div>
        </CardContent>
      </Card>
    </div>
  );
};
