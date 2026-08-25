import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowLeft, Edit, Trash2, Target, FileText, Weight, Calendar, Info, ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";

import { Button } from "@/shared/common/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/common/ui/card";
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

import { useMajorTask, useMajorTaskMutations } from "../../hooks/useMajorTasks";
import { useLocalizedName } from "@/shared/common/localizedName";
import Loader from "@/record-management/components/Loader/loader";

export default function MajorTaskDetailPage() {
  const { id, yearId, goalId } = useParams<{ id: string; yearId: string; goalId: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const localizedName = useLocalizedName();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const { data: majorTask, isLoading } = useMajorTask(id!);
  const { delete: remove } = useMajorTaskMutations();

  const handleDelete = () => {
    if (!id) return;

    remove.mutate(id, {
      onSuccess: () => {
        setIsDeleteDialogOpen(false);
        navigate(`/objective-management/${yearId}/goals/${goalId}`);
      },
    });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader />
      </div>
    );
  }

  if (!majorTask) {
    return (
      <div className="flex flex-col items-center justify-center h-screen gap-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            {t("common.notFound")}
          </h1>
          <p className="text-gray-600 mb-6">{t("majorTask.majorTaskNotFound")}</p>
          <Button onClick={() => navigate(-1)} className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            {t("common.back")}
          </Button>
        </div>
      </div>
    );
  }

  const taskName = localizedName(majorTask?.name);
  const taskDescription = localizedName(majorTask?.description);

  return (
    <div className="container mx-auto py-6 max-w-7xl px-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(-1)}
            className="h-10 w-10 hover:bg-gray-100 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <Target className="w-8 h-8 text-blue-600" />
              <span className="bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
                {taskName}
              </span>
            </h1>
            <p className="text-gray-600 mt-1 ml-11">
              {t("majorTask.taskDetails")}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            onClick={() => navigate(`/objective-management/${yearId}/goals/${goalId}/major-tasks/${id}/edit`)}
            variant="outline"
            className="flex items-center gap-2 border-blue-200 text-blue-600 hover:bg-blue-50 hover:text-blue-700"
          >
            <Edit className="w-4 h-4" />
            {t("common.edit")}
          </Button>
          <Button
            onClick={() => setIsDeleteDialogOpen(true)}
            variant="outline"
            className="flex items-center gap-2 border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
          >
            <Trash2 className="w-4 h-4" />
            {t("common.delete")}
          </Button>
        </div>
      </div>

      <Separator className="mb-8" />

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Description (2/3 width) */}
        <div className="lg:col-span-2">
          {/* Description Card */}
          <Card className="border shadow-sm hover:shadow-md transition-shadow mb-6">
            <CardHeader className="bg-gradient-to-r from-gray-50 to-slate-50 border-b">
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-gray-600" />
                {t("majorTask.description")}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              {taskDescription ? (
                <p className="text-gray-700 text-sm leading-relaxed bg-gray-50 p-4 rounded-lg border">
                  {taskDescription}
                </p>
              ) : (
                <p className="text-gray-400 italic text-sm bg-gray-50 p-4 rounded-lg border">
                  {t("majorTask.noDescription")}
                </p>
              )}
            </CardContent>
          </Card>

          {/* Additional Info */}
          <Card className="border shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b">
              <CardTitle className="flex items-center gap-2">
                <Info className="w-5 h-5 text-blue-600" />
                {t("common.additionalInfo")}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              {majorTask?.goal && (
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">
                    {t("majorTask.parentGoal")}
                  </p>
                  <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-sm font-medium text-green-900">
                      {localizedName(majorTask.goal.name)}
                    </p>
                    {majorTask.goal.weight && (
                      <p className="text-xs text-primary-700 mt-1">
                        {t("goals.weight")}: {majorTask.goal.weight}%
                      </p>
                    )}
                  </div>
                </div>
              )}

              <Separator />

              {/* Timestamps */}
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-gray-500 mb-1">{t("common.createdAt")}</p>
                  {majorTask?.createdAt && (
                    <p className="text-sm font-medium text-gray-800">
                      {new Date(majorTask.createdAt).toLocaleDateString()} 
                      <span className="text-gray-600 ml-2">
                        {new Date(majorTask.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </p>
                  )}
                </div>
                {majorTask?.updatedAt && majorTask?.updatedAt !== majorTask?.createdAt && (
                  <div>
                    <p className="text-xs text-gray-500 mb-1">{t("common.updatedAt")}</p>
                    <p className="text-sm font-medium text-gray-800">
                      {new Date(majorTask.updatedAt).toLocaleDateString()} 
                      <span className="text-gray-600 ml-2">
                        {new Date(majorTask.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Task Details (1/3 width) */}
        <div className="lg:col-span-1">
          {/* Task Info Card */}
          <Card className="border shadow-sm hover:shadow-md transition-shadow mb-6">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b">
              <CardTitle className="flex items-center gap-2">
                <Info className="w-5 h-5 text-blue-600" />
                {t("common.details")}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              {/* Weight */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    <Weight className="w-4 h-4 text-purple-600" />
                    {t("majorTask.weight")}
                  </span>
                  <Badge className="bg-purple-100 text-purple-800 text-base px-3 py-1">
                    {majorTask?.weight || 0}%
                  </Badge>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-purple-500 to-purple-600 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(majorTask?.weight || 0, 100)}%` }}
                  ></div>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {t("majorTask.weightPercentage")}
                </p>
              </div>

              <Separator />

              {/* Weight from Plan Year */}
              {majorTask?.weightFromPlanYear !== undefined && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700 flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-orange-600" />
                      {t("majorTask.weightFromPlanYear")}
                    </span>
                    <Badge variant="outline" className="border-orange-300 text-orange-700">
                      {majorTask.weightFromPlanYear}%
                    </Badge>
                  </div>
                  <p className="text-xs text-gray-500">
                    {t("majorTask.weightFromPlanYearDesc")}
                  </p>
                </div>
              )}

              <Separator />

              {/* Status Badge */}
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">
                  {t("common.status")}
                </p>
                <Badge className="bg-green-100 text-green-800 w-full justify-center py-2">
                  {t("common.active")}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Navigation Card */}
          <Card className="border shadow-sm">
            <CardHeader className="bg-gradient-to-r from-gray-50 to-slate-50 border-b">
              <CardTitle className="text-sm">
                {t("common.navigation")}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-2">
              <Button
                variant="outline"
                className="w-full justify-start gap-2 text-left"
                onClick={() => navigate(`/objective-management/${yearId}/goals/${goalId}`)}
              >
                <ArrowLeft className="w-4 h-4" />
                {t("common.backToGoal")}
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start gap-2 text-left"
                onClick={() => navigate(`/objective-management/${yearId}/goals`)}
              >
                <ArrowLeft className="w-4 h-4" />
                {t("common.backToGoals")}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-red-600">
              <Trash2 className="w-5 h-5" />
              {t("majorTask.confirmDelete")}
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-3">
              <p>{t("majorTask.deleteConfirmation")}</p>
              <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                <p className="text-sm text-red-700 font-medium flex items-center gap-2">
                  <span className="text-red-600">⚠</span> 
                  {t("majorTask.deleteWarning")}
                </p>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel 
              onClick={() => setIsDeleteDialogOpen(false)}
              disabled={remove.isPending}
              className="border-gray-300"
            >
              {t("common.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={remove.isPending}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {remove.isPending ? (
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
    </div>
  );
}
