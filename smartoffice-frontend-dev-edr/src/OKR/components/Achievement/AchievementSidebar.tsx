import { useTranslation } from "react-i18next";
import { 
  TrendingUp, 
  BarChart3, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  Download,
  Settings
} from "lucide-react";
import { Button } from "@/shared/common/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/common/ui/card";
import { Badge } from "@/shared/common/ui/badge";

interface AchievementSidebarProps {
  totalExpectations: number;
  totalAchievements: number;
  completionRate: number;
  pendingAchievements?: number;
  onExport?: () => void;
  onSettings?: () => void;
}

export const AchievementSidebar = ({
  totalExpectations,
  totalAchievements,
  completionRate,
  pendingAchievements = 0,
  onExport,
  onSettings,
}: AchievementSidebarProps) => {
  const { t } = useTranslation();

  return (
    <div className="w-full md:w-80 space-y-4">
      {/* Director Info Card */}
      <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            {t("achievement.directorDashboard", "Director Dashboard")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Badge className="bg-blue-600 text-white">
            {t("achievement.director", "Director")}
          </Badge>
          <p className="text-sm text-gray-600 mt-2">
            {t("achievement.manageYourExpectations", "Manage your expectations and track achievements")}
          </p>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">
            {t("achievement.quickStats", "Quick Stats")}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {/* Expectations */}
          <div className="flex items-center justify-between p-2 bg-blue-50 rounded-lg">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-blue-600" />
              <span className="text-sm text-gray-700">
                {t("achievement.expectations", "Expectations")}
              </span>
            </div>
            <span className="font-bold text-blue-600">{totalExpectations}</span>
          </div>

          {/* Achievements */}
          <div className="flex items-center justify-between p-2 bg-green-50 rounded-lg">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-primary-600" />
              <span className="text-sm text-gray-700">
                {t("achievement.achievements", "Achievements")}
              </span>
            </div>
            <span className="font-bold text-primary-600">{totalAchievements}</span>
          </div>

          {/* Completion Rate */}
          <div className="flex items-center justify-between p-2 bg-purple-50 rounded-lg">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-purple-600" />
              <span className="text-sm text-gray-700">
                {t("achievement.completion", "Completion")}
              </span>
            </div>
            <span className="font-bold text-purple-600">{completionRate}%</span>
          </div>

          {/* Pending */}
          {pendingAchievements > 0 && (
            <div className="flex items-center justify-between p-2 bg-orange-50 rounded-lg">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-orange-600" />
                <span className="text-sm text-gray-700">
                  {t("achievement.pending", "Pending")}
                </span>
              </div>
              <span className="font-bold text-orange-600">{pendingAchievements}</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Progress Indicator */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">
            {t("achievement.progress", "Progress")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-gray-600">
                {t("achievement.overall", "Overall")}
              </span>
              <span className="font-medium">{completionRate}%</span>
            </div>
            <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all ${
                  completionRate >= 100
                    ? "bg-green-500"
                    : completionRate >= 75
                    ? "bg-blue-500"
                    : completionRate >= 50
                    ? "bg-yellow-500"
                    : "bg-red-500"
                }`}
                style={{ width: `${Math.min(completionRate, 100)}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-gray-500 mt-2">
              <span>
                {totalAchievements} / {totalExpectations}
              </span>
              <span>
                {totalExpectations > 0
                  ? `${totalExpectations - totalAchievements} remaining`
                  : t("achievement.noExpectations", "No expectations")}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Status Alert */}
      {completionRate < 50 && totalExpectations > 0 && (
        <Card className="border-orange-200 bg-orange-50">
          <CardContent className="pt-4">
            <div className="flex gap-2">
              <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-orange-900">
                  {t("achievement.lowCompletion", "Low Completion")}
                </p>
                <p className="text-xs text-orange-700 mt-1">
                  {t(
                    "achievement.lowCompletionMessage",
                    "You have completed less than 50% of your expectations. Please update your achievements."
                  )}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Action Buttons */}
      <div className="space-y-2">
        {onExport && (
          <Button
            onClick={onExport}
            variant="outline"
            className="w-full justify-start"
          >
            <Download className="w-4 h-4 mr-2" />
            {t("achievement.export", "Export")}
          </Button>
        )}
        {onSettings && (
          <Button
            onClick={onSettings}
            variant="outline"
            className="w-full justify-start"
          >
            <Settings className="w-4 h-4 mr-2" />
            {t("achievement.settings", "Settings")}
          </Button>
        )}
      </div>

      {/* Help Section */}
      <Card className="bg-gray-50">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">
            {t("achievement.tips", "Tips")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="text-xs text-gray-600 space-y-2">
            <li className="flex gap-2">
              <span className="text-blue-600 font-bold">•</span>
              <span>
                {t(
                  "achievement.tip1",
                  "Click on cells to add achievements"
                )}
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-blue-600 font-bold">•</span>
              <span>
                {t(
                  "achievement.tip2",
                  "Save individual achievements or batch save"
                )}
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-blue-600 font-bold">•</span>
              <span>
                {t(
                  "achievement.tip3",
                  "Use quarters to navigate through the year"
                )}
              </span>
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};
