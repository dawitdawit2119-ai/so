// Organization Summary Cards
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/common/ui/card";
import { TrendingUp, Users, Target, Award } from "lucide-react";
import { useTranslation } from "react-i18next";
import { OrgSummary } from "../../../types/okr-reports-v2.types";
import { formatProgress, formatDecimal } from "../../../utils/dashboard-v2-utils";
import { ProgressBadge } from "../shared/ProgressBadge";

interface OrgSummaryCardsProps {
  summary: OrgSummary;
}

export const OrgSummaryCards = ({ summary }: OrgSummaryCardsProps) => {
  const { t } = useTranslation();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Overall Progress */}
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
            <div className="p-2 bg-blue-50 rounded-lg">
              <TrendingUp className="w-4 h-4 text-blue-600" />
            </div>
            {t("dashboard.overallProgress", "Overall Progress")}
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

      {/* Average Position Progress */}
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
            <div className="p-2 bg-green-50 rounded-lg">
              <Users className="w-4 h-4 text-green-600" />
            </div>
            {t("dashboard.avgPositionProgress", "Avg Position Progress")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-end justify-between">
            <div className="text-3xl font-bold text-gray-900">
              {formatProgress(summary.averagePositionProgressPercent)}
            </div>
            <ProgressBadge progress={summary.averagePositionProgressPercent} size="sm" />
          </div>
        </CardContent>
      </Card>

      {/* Total Goals */}
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
            <div className="p-2 bg-amber-50 rounded-lg">
              <Target className="w-4 h-4 text-amber-600" />
            </div>
            {t("dashboard.totalGoals", "Total Goals")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-end justify-between">
            <div className="text-3xl font-bold text-gray-900">{summary.totalGoalCount}</div>
            <div className="text-xs text-gray-500">
              {summary.totalPositionCount} {t("dashboard.positions", "positions")}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Total Achievement */}
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
            <div className="p-2 bg-purple-50 rounded-lg">
              <Award className="w-4 h-4 text-purple-600" />
            </div>
            {t("dashboard.totalAchievement", "Total Achievement")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-gray-900">{formatDecimal(summary.totalAchievementSum)}</div>
        </CardContent>
      </Card>
    </div>
  );
};
