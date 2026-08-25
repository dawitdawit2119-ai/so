// components/AchievementDetail.tsx
import { useTranslation } from "react-i18next";
import { X, Target, FileText, Calendar, TrendingUp, User, BarChart3 } from "lucide-react";

import { Button } from "@/shared/common/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/shared/common/ui/dialog";
import { Badge } from "@/shared/common/ui/badge";
import { Separator } from "@/shared/common/ui/separator";
import { Progress } from "@/shared/common/ui/progress";
import i18n from "@/i18n";


interface AchievementDetailProps {
  achievement: any;
  isOpen: boolean;
  onClose: () => void;
  onEdit?: () => void;
}

export default function AchievementDetail({
  achievement,
  isOpen,
  onClose,
  onEdit,
}: AchievementDetailProps) {
  const { t } = useTranslation();

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(i18n.language === "am" ? "am-ET" : "en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Calculate progress percentage if target value exists
  const calculateProgress = () => {
    if (!achievement.expectation?.targetValue) return 0;
    const currentValue = achievement.expectation.currentValue || 0;
    return Math.min((currentValue / achievement.expectation.targetValue) * 100, 100);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center gap-2">
              <Target className="w-5 h-5" />
              {t("achievement.achievementDetails")}
            </DialogTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="h-8 w-8">
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Header Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-gray-500" />
                <span className="text-sm font-medium text-gray-700">
                  {t("achievement.expectation")}
                </span>
              </div>
              <div className="font-medium text-gray-900">
                {achievement.expectation?.name 
                  ? (i18n.language === "am" ? achievement.expectation.name.am : achievement.expectation.name.en)
                  : t("achievement.unknownExpectation")}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-gray-500" />
                <span className="text-sm font-medium text-gray-700">
                  {t("achievement.value")}
                </span>
              </div>
              <Badge className="bg-green-100 text-green-800 hover:bg-primary-100 px-3 py-1">
                <span className="text-lg font-bold">{achievement.value}</span>
                <span className="ml-1 text-sm">{t("achievement.units")}</span>
              </Badge>
            </div>
          </div>

          {/* Progress Bar (if target exists) */}
          {achievement.expectation?.targetValue && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">{t("achievement.progress")}</span>
                <span className="font-medium">{calculateProgress().toFixed(1)}%</span>
              </div>
              <Progress value={calculateProgress()} className="h-3" />
              <div className="flex justify-between text-xs text-gray-500">
                <span>
                  {t("achievement.current")}: {achievement.expectation.currentValue || 0}
                </span>
                <span>
                  {t("achievement.target")}: {achievement.expectation.targetValue}
                </span>
                <span>
                  {t("achievement.remaining")}: {Math.max(0, achievement.expectation.targetValue - (achievement.expectation.currentValue || 0))}
                </span>
              </div>
            </div>
          )}

          <Separator />

          {/* Remarks */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700">
                {t("achievement.remark")}
              </span>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg border min-h-[100px]">
              <p className="text-gray-700 whitespace-pre-wrap">
                {achievement.remark || t("achievement.noRemark")}
              </p>
            </div>
          </div>

          {achievement.overachievementRemark && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-primary">
                  {t("achievement.overAchievementRemark", "Over-Achievement Justification")}
                </span>
              </div>
              <div className="bg-primary-50 p-4 rounded-lg border border-primary-200 min-h-15">
                <p className="text-gray-700 whitespace-pre-wrap">
                  {achievement.overachievementRemark}
                </p>
              </div>
            </div>
          )}

          <Separator />

          {/* Expectation Details (if available) */}
          {achievement.expectation?.description && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-gray-500" />
                <span className="text-sm font-medium text-gray-700">
                  {t("achievement.expectationDescription")}
                </span>
              </div>
              <div className="bg-blue-50 p-3 rounded-lg border">
                <p className="text-gray-700 text-sm">
                  {i18n.language === "am" 
                    ? achievement.expectation.description.am 
                    : achievement.expectation.description.en}
                </p>
              </div>
            </div>
          )}

          <Separator />

          {/* Metadata */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-gray-500" />
                <span className="font-medium text-gray-700">
                  {t("common.createdAt")}
                </span>
              </div>
              <div className="text-gray-600">
                {formatDate(achievement.createdAt)}
              </div>
            </div>

            {achievement.updatedAt && (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-500" />
                  <span className="font-medium text-gray-700">
                    {t("common.updatedAt")}
                  </span>
                </div>
                <div className="text-gray-600">
                  {formatDate(achievement.updatedAt)}
                </div>
              </div>
            )}

            {achievement.createdBy && (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-gray-500" />
                  <span className="font-medium text-gray-700">
                    {t("achievement.createdBy")}
                  </span>
                </div>
                <div className="text-gray-600">
                  {achievement.createdBy}
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          {onEdit && (
            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={onClose}>
                {t("common.close")}
              </Button>
              <Button
                onClick={onEdit}
                className="bg-blue-600 hover:bg-blue-700">
                {t("common.edit")}
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}