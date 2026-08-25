// components/Goals/GoalDetail.tsx
import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router-dom";
import {
  X,
  FileText,
  Target,
  Weight,
  User,
  ChevronLeft,
  Plus,
  Edit,
  Trash2,
} from "lucide-react";

import { Button } from "@/shared/common/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/shared/common/ui/dialog";
import { Badge } from "@/shared/common/ui/badge";
import { Separator } from "@/shared/common/ui/separator";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/shared/common/ui/alert-dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/common/ui/card";

import { useLocalizedName } from "@/shared/common/localizedName";
import Loader from "@/record-management/components/Loader/loader";

interface GoalDetailProps {
  goal: any;
  isOpen: boolean;
  onClose: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

export default function GoalDetail({
  goal,
  isOpen,
  onClose,
  onEdit,
  onDelete,
}: GoalDetailProps) {
  const { t } = useTranslation();
  const localizedName = useLocalizedName();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const goalName = useMemo(() => {
    return localizedName(goal?.name);
  }, [goal?.name, localizedName]);

  const goalDescription = useMemo(() => {
    return localizedName(goal?.description);
  }, [goal?.description, localizedName]);

  const handleDelete = () => {
    if (onDelete) {
      setIsLoading(true);
      onDelete();
    }
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col p-0">
          <DialogHeader className="p-6 pb-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onClose}
                  className="h-8 w-8">
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <div>
                  <DialogTitle className="flex items-center gap-2">
                    <Target className="w-5 h-5" />
                    {t("goals.goalDetails")}
                  </DialogTitle>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {onEdit && (
                  <Button
                    onClick={onEdit}
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-2">
                    <Edit className="w-4 h-4" />
                    {t("common.edit")}
                  </Button>
                )}
                {onDelete && (
                  <Button
                    onClick={() => setIsDeleteDialogOpen(true)}
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-2 text-red-600 hover:text-red-700 hover:bg-red-50">
                    <Trash2 className="w-4 h-4" />
                    {t("common.delete")}
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onClose}
                  className="h-8 w-8">
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </DialogHeader>

          <Separator className="mt-4" />

          <div className="flex-1 overflow-y-auto p-6">
            {isLoading ? (
              <div className="flex justify-center items-center h-48">
                <Loader />
              </div>
            ) : (
              <div className="space-y-6">
                {/* Goal Name */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <FileText className="w-4 h-4" />
                      {t("goals.name")}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-800 font-medium">{goalName}</p>
                  </CardContent>
                </Card>

                {/* Goal Description */}
                {goalDescription && (
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg">
                        {t("goals.description")}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-gray-700 whitespace-pre-wrap">
                        {goalDescription}
                      </p>
                    </CardContent>
                  </Card>
                )}

                {/* Goal Metadata */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Weight */}
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base flex items-center gap-2">
                        <Weight className="w-4 h-4" />
                        {t("goals.weight")}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-2">
                        <Badge className="bg-blue-100 text-blue-800 text-lg px-3 py-1">
                          {goal?.weight || 0}%
                        </Badge>
                        <span className="text-sm text-gray-600">
                          {t("goals.weightPercentage")}
                        </span>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Owner Position */}
                  {goal?.positionId && (
                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base flex items-center gap-2">
                          <User className="w-4 h-4" />
                          {t("goals.owner")}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-gray-800">
                          {goal?.position?.name || goal?.positionId}
                        </p>
                      </CardContent>
                    </Card>
                  )}
                </div>

                {/* Plan Year Info */}
                {goal?.planYear && (
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">
                        {t("goals.planYear")}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Badge variant="outline" className="text-base px-3 py-1">
                        {goal.planYear.year}
                      </Badge>
                    </CardContent>
                  </Card>
                )}

                {/* Timestamps */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">
                      {t("common.information")}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    {goal?.createdAt && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">
                          {t("common.createdAt")}:
                        </span>
                        <span className="text-gray-800">
                          {new Date(goal.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                    {goal?.updatedAt && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">
                          {t("common.updatedAt")}:
                        </span>
                        <span className="text-gray-800">
                          {new Date(goal.updatedAt).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("goals.confirmDelete")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("goals.deleteConfirmation")}
              <br />
              <span className="font-medium text-red-600">
                {t("goals.deleteWarning")}
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => setIsDeleteDialogOpen(false)}
              disabled={isLoading}>
              {t("common.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isLoading}
              className="bg-red-600 hover:bg-red-700">
              {isLoading ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent mr-2" />
                  {t("common.deleting")}
                </>
              ) : (
                t("common.delete")
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
