// Employee Summary Cards
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/common/ui/card";
import { TrendingUp, CheckSquare, Award } from "lucide-react";
import { useTranslation } from "react-i18next";
import { EmployeeSummary } from "../../../types/okr-reports-v2.types";
import { formatProgress, formatDecimal } from "../../../utils/dashboard-v2-utils";
import { ProgressBadge } from "../shared/ProgressBadge";

interface EmployeeSummaryCardsProps {
  summary: EmployeeSummary;
}

export const EmployeeSummaryCards = ({ summary }: EmployeeSummaryCardsProps) => {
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
            {t("dashboard.myProgress", "My Progress")}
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

      {/* Total Tasks */}
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
            <div className="p-2 bg-green-50 rounded-lg">
              <CheckSquare className="w-4 h-4 text-green-600" />
            </div>
            {t("dashboard.myTasks", "My Tasks")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-gray-900">{summary.totalDetailTaskCount}</div>
        </CardContent>
      </Card>

      {/* Total Achievement */}
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
            <div className="p-2 bg-purple-50 rounded-lg">
              <Award className="w-4 h-4 text-purple-600" />
            </div>
            {t("dashboard.myAchievement", "My Achievement")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-gray-900">{formatDecimal(summary.totalAchievementSum)}</div>
        </CardContent>
      </Card>
    </div>
  );
};
