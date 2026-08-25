// components/Goals/GoalDetailPage.tsx (updated layout)
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowLeft, Edit, Trash2, Target, FileText, Weight, User, Calendar, CirclePlus, Info } from "lucide-react";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/shared/common/ui/dialog";

import { useGoal, useGoalMutations, useGoals } from "../../hooks/useGoals";
import { useLocalizedName } from "@/shared/common/localizedName";
import Loader from "@/record-management/components/Loader/loader";
import MajorTaskForm from "../MajorTask/MajorTaskForm";
import MajorTaskList from "../MajorTask/MajorTaskList";

export default function GoalDetailPage() {
  const { id, yearId } = useParams<{ id: string; yearId: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const localizedName = useLocalizedName();
  const queryClient = useQueryClient();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [openMajorTaskModal, setOpenMajorTaskModal] = useState(false);

  const { data: goal, isLoading } = useGoal(id!);
  const { delete: remove } = useGoalMutations();
  useGoals(yearId!);
const remainingGoalWeight = 100 - (goal?.totalMajorWeight)
const goalWeight = goal?.weight
const totalMajorWeight = goal?.totalMajorWeight
const totalMetrics = (goalWeight * totalMajorWeight)/100
const totalRemainingMetrics = (remainingGoalWeight * goalWeight)/100
  const handleDelete = () => {
    if (!id) return;

    remove.mutate(id, {
      onSuccess: () => {
        setIsDeleteDialogOpen(false);
        navigate(`/objective-management/${yearId}/goals`);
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

  if (!goal) {
    return (
      <div className="flex flex-col items-center justify-center h-screen gap-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            {t("common.notFound")}
          </h1>
          <p className="text-gray-600 mb-6">{t("goals.goalNotFound")}</p>
          <Button onClick={() => navigate(-1)} className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            {t("common.back")}
          </Button>
        </div>
      </div>
    );
  }

  const goalName = localizedName(goal?.name);
  const goalDescription = localizedName(goal?.description);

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
              <Target className="w-8 h-8 text-primary-600" />
              <span className="bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent text-sm">
                {goalName}
              </span>
            </h1>
            <p className="text-gray-600 mt-1 ml-11">
              {t("goals.goalDetails")}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            onClick={() => setOpenMajorTaskModal(true)}
            className="flex items-center gap-2 bg-gradient-to-r from-primary to-emerald-600 hover:from-primary-700 hover:to-emerald-700 text-white shadow-md"
          >
            <CirclePlus className="w-4 h-4" />
            {t("majorTask.createMajorTask")}
          </Button>
          <Button
            onClick={() => navigate(`/objective-management/${yearId}/goals/${id}/edit`)}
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

      {/* Main Content Grid - Reversed layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Column - Major Tasks (3/4 width) */}
        <div className="lg:col-span-3">
          <div className="mb-6">
            
            <MajorTaskList goalId={id!} />
          </div>
        </div>

        {/* Right Column - Goal Details (1/4 width) */}
        <div className="lg:col-span-1">
          {/* Goal Info Card */}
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
                    {t("goals.weight")}
                  </span>
                  <Badge className="bg-purple-100 text-purple-800 text-base px-3 py-1">
                    {goal?.weight || 0}%
                  </Badge>
                </div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    <Weight className="w-4 h-4 text-blue-600" />
                    {t("goals.Totalweight")}
                  </span>
                  <div className="flex flex-col items-end gap-1">
                    <div className="text-xs text-gray-500">{t("majorTask.weight")}: {goal?.totalMajorWeight || 0}%</div>
                    <div className="text-xs text-gray-500">{t("majorTask.taskWeight")}: {totalMetrics?.toFixed(1) || 0}%</div>
                  </div>
                </div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    <Weight className="w-4 h-4 text-orange-600" />
                    {t("goals.Remaining")}
                  </span>
                  <div className="flex flex-col items-end gap-1">
                    <div className="text-xs text-gray-500">{t("majorTask.weight")}: {(100)-(goal?.totalMajorWeight) || 0}%</div>
                    <div className="text-xs text-gray-500">{t("majorTask.taskWeight")}: {totalRemainingMetrics?.toFixed(1) || 0}%</div>
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-purple-500 to-purple-600 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(goal?.weight || 0, 100)}%` }}
                  ></div>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {t("goals.weightPercentage")}
                </p>
              </div>

              <Separator />

              {/* Plan Year */}
              {goal?.planYear && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700 flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-orange-600" />
                      {t("goals.planYear")}
                    </span>
                    <Badge variant="outline" className="border-orange-300 text-orange-700">
                      {goal.planYear.year}
                    </Badge>
                  </div>
                </div>
              )}

              <Separator />

              {/* Timestamps */}
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-gray-500 mb-1">{t("common.createdAt")}</p>
                  {goal?.createdAt && (
                    <p className="text-sm font-medium text-gray-800">
                      {new Date(goal.createdAt).toLocaleDateString()} 
                      <span className="text-gray-600 ml-2">
                        {new Date(goal.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </p>
                  )}
                </div>
                {goal?.updatedAt && goal?.updatedAt !== goal?.createdAt && (
                  <div>
                    <p className="text-xs text-gray-500 mb-1">{t("common.updatedAt")}</p>
                    <p className="text-sm font-medium text-gray-800">
                      {new Date(goal.updatedAt).toLocaleDateString()} 
                      <span className="text-gray-600 ml-2">
                        {new Date(goal.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Description Card */}
          <Card className="border shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="bg-gradient-to-r from-gray-50 to-slate-50 border-b">
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-gray-600" />
                {t("goals.description")}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              {goalDescription ? (
                <p className="text-gray-700 text-sm leading-relaxed bg-gray-50 p-3 rounded-lg border">
                  {goalDescription}
                </p>
              ) : (
                <p className="text-gray-400 italic text-sm bg-gray-50 p-3 rounded-lg border">
                  {t("goals.noDescription")}
                </p>
              )}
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
              {t("goals.confirmDelete")}
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-3">
              <p>{t("goals.deleteConfirmation")}</p>
              <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                <p className="text-sm text-red-700 font-medium flex items-center gap-2">
                  <span className="text-red-600">⚠</span> 
                  {t("goals.deleteWarning")}
                </p>
              </div>
              {goal?.majorTasks?.length > 0 && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-md">
                  <p className="text-sm text-amber-700">
                    {t("goals.hasMajorTasks", { count: goal.majorTasks.length })}
                  </p>
                </div>
              )}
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

      {/* Major Task Creation Modal */}
      <Dialog open={openMajorTaskModal} onOpenChange={setOpenMajorTaskModal}>
        <DialogContent className="w-full max-w-5xl max-h-[90vh] overflow-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-primary-700">
              <CirclePlus className="w-5 h-5" />
              {t("majorTask.createMajorTask")}
            </DialogTitle>
            <div className="text-sm text-gray-600 space-y-1">
              <p>
                {t("majorTask.forGoal")}: <span className="font-medium">{goalName}</span>
              </p>
              {goal?.weight && (
                <p className="text-xs text-gray-500 flex items-center gap-1">
                  <Weight className="w-3 h-3" />
                  {t("goals.goalWeight")}: {goal.weight}%
                </p>
              )}
            </div>
          </DialogHeader>
          <div className="px-1">
            <MajorTaskForm
              goalId={id!}
              yearId={yearId!}
              onSuccess={() => {
                setOpenMajorTaskModal(false);
                queryClient.invalidateQueries({ queryKey: ["majorTasks"] });
              }}
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}