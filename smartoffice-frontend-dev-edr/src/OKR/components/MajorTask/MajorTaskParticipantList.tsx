import { useState, useMemo, useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
  Filter,
  RefreshCw,
  Users,
  ArrowLeft,
  UserPlus,
  AlertTriangle,
  Target,
  Calendar,
  FileText,
  BarChart3,
  TrendingUp,
  Clock,
  Layers,
  Percent,
} from "lucide-react";

import { Button } from "@/shared/common/ui/button";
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
import { AdvancedTable } from "@/shared/common/ui/table/AdvancedTable";
import { Badge } from "@/shared/common/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/common/ui/card";
import { Input } from "@/shared/common/ui/input";

import {
  useMajorTasksParticipant,
  useMajorTaskMutations,
  useMajorTask,
} from "../../hooks/useMajorTasks";
import { MajorTaskParticipantColumnDefn } from "./MajorTaskParticipantColumn";
import Loader from "@/record-management/components/Loader/loader";
import MajorTaskParticipantForm from "./MajorTaskParticipantForm";
import i18n from "@/i18n";

interface MajorTaskParticipantListProps {
  majorTaskId: string;
  onBack: () => void;
}

export default function MajorTaskParticipantList({
  majorTaskId,
  onBack,
}: MajorTaskParticipantListProps) {
  const { t } = useTranslation();

  const [pageIndex, setPageIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingParticipant, setEditingParticipant] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const pageSize = 10;

  // Fetch major task details
  const {
    data: majorTaskData,
    isLoading: isLoadingMajorTask,
    error: majorTaskError,
  } = useMajorTask(majorTaskId);

  const baseParams = useMemo(() => {
    const params: Record<string, any> = {
      skip: pageIndex * pageSize,
      take: pageSize,
    };
    if (searchTerm) {
      params.search = searchTerm;
    }
    return params;
  }, [pageIndex, searchTerm]);

  const {
    data: participantsResponse,
    isLoading: isLoadingParticipants,
    refetch,
    isRefetching,
    error: participantsError,
  } = useMajorTasksParticipant(majorTaskId, baseParams);

  const mutations = useMajorTaskMutations();

  // Extract participants from response
  const participants = useMemo(() => {
    if (!participantsResponse) return [];
    if (Array.isArray(participantsResponse)) return participantsResponse;
    return (
      participantsResponse?.data?.items || participantsResponse?.items || []
    );
  }, [participantsResponse]);

  // Get total count for pagination
  const totalCount = useMemo(() => {
    if (!participantsResponse) return 0;
    if (Array.isArray(participantsResponse)) return participantsResponse.length;
    return (
      participantsResponse?.data?.total ||
      participantsResponse?.total ||
      participants.length
    );
  }, [participantsResponse, participants]);

  const handlePageChange = (newPage: number) => {
    setPageIndex(newPage);
  };

  const handleDelete = (id: string) => {
    setSelectedId(id);
    setIsDeleteDialogOpen(true);
  };

  const handleEdit = (participant: any) => {
    setEditingParticipant(participant);
    setIsCreateDialogOpen(true);
  };

  const confirmDelete = () => {
    if (!selectedId) return;

    mutations.deleteParticipant.mutate(
      { id: selectedId },
      {
        onSuccess: () => {
          setIsDeleteDialogOpen(false);
          setSelectedId(null);
          refetch();
        },
      },
    );
  };

  const handleClearFilters = () => {
    setSearchTerm("");
    setPageIndex(0);
  };

  // Auto-refetch when participants change
  useEffect(() => {
    if (participants.length === 0 && pageIndex > 0) {
      setPageIndex(0);
    }
  }, [participants.length, pageIndex]);

  const columns = MajorTaskParticipantColumnDefn({
    onDelete: handleDelete,
    onEdit: handleEdit,
  });

  const isLoading = isLoadingMajorTask || isLoadingParticipants;
  const error = majorTaskError || participantsError;

  // Format date
  const formatDate = (dateString?: string) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString(i18n.language === "am" ? "am-ET" : "en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header Section with Major Task Details */}
      <Card className="border">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={onBack}
                className="h-8 w-8"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div>
                <h2 className="text-xl font-semibold text-gray-800">
                  {t("majorTask.participants")}
                </h2>
                <p className="text-sm text-gray-600">
                  {t("majorTask.forTask")}:
                  <span className="font-medium text-primary-600 ml-1">
                    {isLoadingMajorTask
                      ? t("common.loading")
                      : majorTaskData?.name
                        ? i18n.language === "am"
                          ? majorTaskData.name.am
                          : majorTaskData.name.en
                        : t("majorTask.unknownTask")}
                  </span>
                </p>
              </div>
            </div>
            {majorTaskData.majorTaskParticipants?.length === 0 && (
              <Button
                onClick={() => setIsCreateDialogOpen(true)}
                className="flex items-center gap-2 bg-primary hover:bg-primary-700"
                disabled={isLoading}
              >
                <UserPlus className="w-4 h-4" />
                {t("majorTask.addParticipant")}
              </Button>
            )}
          </div>

          {/* Enhanced Major Task Details */}
          {!isLoadingMajorTask && majorTaskData && (
            <div className="mt-4 space-y-4">
              {/* Primary Metrics — 4 columns */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-linear-to-br from-blue-500 to-blue-700 p-4 rounded-xl text-white shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-blue-100 uppercase tracking-wide">
                      {t("majorTask.taskWeight")}
                    </span>
                    <Target className="w-4 h-4 text-blue-200" />
                  </div>
                  <div className="text-3xl font-bold">
                    {majorTaskData.weight ?? 0}%
                  </div>
                  <div className="text-xs text-blue-200 mt-1">
                    {t("majorTask.ofGoal")}
                  </div>
                </div>

                <div className="bg-linear-to-br from-green-500 to-green-700 p-4 rounded-xl text-white shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-green-100 uppercase tracking-wide">
                      {t("majorTask.currentWeight", {
                        defaultValue: "Current Weight",
                      })}
                    </span>
                    <TrendingUp className="w-4 h-4 text-green-200" />
                  </div>
                  <div className="text-3xl font-bold">
                    {majorTaskData.currentWeight ?? 0}%
                  </div>
                  <div className="text-xs text-green-200 mt-1">
                    {t("majorTask.achieved", {
                      defaultValue: "Achieved so far",
                    })}
                  </div>
                </div>

                <div className="bg-linear-to-br from-amber-500 to-amber-600 p-4 rounded-xl text-white shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-amber-100 uppercase tracking-wide">
                      {t("majorTask.participants")}
                    </span>
                    <Users className="w-4 h-4 text-amber-200" />
                  </div>
                  <div className="text-3xl font-bold">
                    {majorTaskData.majorTaskParticipants?.length ?? totalCount}
                  </div>
                  <div className="text-xs text-amber-200 mt-1">
                    {t("majorTask.totalParticipants")}
                  </div>
                </div>

                <div className="bg-linear-to-br from-purple-500 to-purple-700 p-4 rounded-xl text-white shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-purple-100 uppercase tracking-wide">
                      {t("common.updatedAt", { defaultValue: "Updated" })}
                    </span>
                    <Clock className="w-4 h-4 text-purple-200" />
                  </div>
                  <div className="text-sm font-semibold leading-snug">
                    {formatDate(majorTaskData.updatedAt)}
                  </div>
                  <div className="text-xs text-purple-200 mt-1">
                    {t("common.createdAt")}:{" "}
                    {formatDate(majorTaskData.createdAt)}
                  </div>
                </div>
              </div>

              {/* Plan Year Metrics — 3 columns */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-linear-to-br from-indigo-500 to-indigo-700 p-4 rounded-xl text-white shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-indigo-100 uppercase tracking-wide">
                      {t("majorTask.planYearWeight", {
                        defaultValue: "Plan Year Weight",
                      })}
                    </span>
                    <Percent className="w-4 h-4 text-indigo-200" />
                  </div>
                  <div className="text-3xl font-bold">
                    {majorTaskData.weightFromPlanYear ?? 0}%
                  </div>
                  <div className="text-xs text-indigo-200 mt-1">
                    {t("majorTask.ofPlanYear", {
                      defaultValue: "of plan year total",
                    })}
                  </div>
                </div>

                <div className="bg-linear-to-br from-rose-500 to-rose-700 p-4 rounded-xl text-white shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-rose-100 uppercase tracking-wide">
                      {t("majorTask.currentPlanYearWeight", {
                        defaultValue: "Plan Year Progress",
                      })}
                    </span>
                    <BarChart3 className="w-4 h-4 text-rose-200" />
                  </div>
                  <div className="text-3xl font-bold">
                    {majorTaskData.currentWeightFromPlanYear ?? 0}%
                  </div>
                  <div className="text-xs text-rose-200 mt-1">
                    {t("majorTask.planYearProgress", {
                      defaultValue: "Achieved in plan year",
                    })}
                  </div>
                </div>

                <div className="bg-linear-to-br from-slate-600 to-slate-800 p-4 rounded-xl text-white shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-slate-300 uppercase tracking-wide">
                      {t("majorTask.totalDetailWeight", {
                        defaultValue: "Detail Weight",
                      })}
                    </span>
                    <Layers className="w-4 h-4 text-slate-300" />
                  </div>
                  <div className="text-3xl font-bold">
                    {majorTaskData.totalDetailWeight ?? 0}
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    {t("majorTask.detailWeightTotal", {
                      defaultValue: "Total across all details",
                    })}
                  </div>
                </div>
              </div>

              {/* Task Description */}
              {majorTaskData.description && (
                <div className="p-4 bg-blue-50 rounded-xl border border-blue-200">
                  <div className="flex items-center gap-2 mb-2">
                    <FileText className="w-4 h-4 text-blue-600" />
                    <span className="text-sm font-semibold text-gray-700">
                      {t("majorTask.description")}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {i18n.language === "am"
                      ? majorTaskData.description.am
                      : majorTaskData.description.en}
                  </p>
                </div>
              )}

              {/* Parent Goal Section */}
              {majorTaskData.goal && (
                <div className="bg-linear-to-br from-slate-700 to-slate-900 p-4 rounded-xl text-white shadow-sm">
                  <div className="flex items-center gap-2 mb-3">
                    <Target className="w-4 h-4 text-slate-300" />
                    <span className="text-xs font-semibold text-slate-300 uppercase tracking-wide">
                      {t("majorTask.parentGoal", {
                        defaultValue: "Parent Goal",
                      })}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <div className="text-sm font-bold text-white mb-1 leading-snug">
                        {i18n.language === "am"
                          ? majorTaskData.goal.name?.am
                          : majorTaskData.goal.name?.en}
                      </div>
                      {majorTaskData.goal.description && (
                        <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">
                          {i18n.language === "am"
                            ? majorTaskData.goal.description.am
                            : majorTaskData.goal.description.en}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-col gap-2">
                      <div className="bg-white/10 rounded-lg p-3 flex justify-between items-center">
                        <span className="text-xs text-slate-300">
                          {t("majorTask.goalWeight", {
                            defaultValue: "Goal Weight",
                          })}
                        </span>
                        <span className="text-lg font-bold text-white">
                          {majorTaskData.goal.weight ?? 0}%
                        </span>
                      </div>
                      <div className="bg-white/10 rounded-lg p-3 flex justify-between items-center">
                        <span className="text-xs text-slate-300">
                          {t("majorTask.goalCurrentWeight", {
                            defaultValue: "Goal Progress",
                          })}
                        </span>
                        <span className="text-lg font-bold text-green-400">
                          {majorTaskData.goal.currentWeight ?? 0}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Quick Stats */}
          <div className="mt-4 flex flex-wrap gap-2">
            <Badge variant="outline" className="bg-blue-50 text-blue-700">
              <Users className="w-3 h-3 mr-1" />
              {t("majorTask.totalParticipants")}: {totalCount}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Filters Section */}
      <Card className="border">
        <CardHeader className="py-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Filter className="w-4 h-4" />
              {t("common.filters")}
            </CardTitle>
            <div className="text-sm text-gray-500">
              {t("majorTask.showing")} {Math.min(pageSize, participants.length)}{" "}
              {t("majorTask.of")} {totalCount} {t("majorTask.participants")}
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder={t("majorTask.searchParticipants")}
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPageIndex(0);
                }}
                className="w-full"
                disabled={isLoading}
              />
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={handleClearFilters}
                className="whitespace-nowrap"
                disabled={!searchTerm || isLoading}
              >
                {t("common.clear")}
              </Button>
              <Button
                variant="outline"
                onClick={() => refetch()}
                disabled={isRefetching || isLoading}
                className="whitespace-nowrap"
              >
                <RefreshCw
                  className={`w-4 h-4 mr-2 ${isRefetching ? "animate-spin" : ""}`}
                />
                {t("common.refresh")}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Content Section */}
      <Card className="flex-1 border">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex justify-center items-center h-48">
              <Loader />
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                <AlertTriangle className="w-8 h-8 text-red-600" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {t("common.error")}
              </h3>
              <p className="text-gray-500 mb-6 max-w-md mx-auto">
                {majorTaskError
                  ? t("majorTask.taskLoadError")
                  : t("majorTask.loadError")}
              </p>
              <Button variant="outline" onClick={() => refetch()}>
                <RefreshCw className="w-4 h-4 mr-2" />
                {t("common.retry")}
              </Button>
            </div>
          ) : participants.length === 0 ? (
            <div className="text-center py-12">
              <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <Users className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {t("majorTask.noParticipants")}
              </h3>
              <p className="text-gray-500 mb-6 max-w-md mx-auto">
                {searchTerm
                  ? t("majorTask.noParticipantsFound")
                  : t("majorTask.addFirstParticipant")}
              </p>
              {!searchTerm && (
                <Button
                  onClick={() => setIsCreateDialogOpen(true)}
                  className="bg-primary hover:bg-primary-700"
                >
                  <UserPlus className="w-4 h-4 mr-2" />
                  {t("majorTask.addFirstParticipant")}
                </Button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <AdvancedTable
                columns={columns}
                data={participants}
                tableName={t("majorTask.participants")}
                itemCount={totalCount}
                pageIndex={pageIndex}
                onPageChange={handlePageChange}
                nextFunction={() => handlePageChange(pageIndex + 1)}
                prevFunction={() =>
                  handlePageChange(Math.max(pageIndex - 1, 0))
                }
                refresh={refetch}
                pageSize={pageSize}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create/Edit Participant Dialog */}
      <MajorTaskParticipantForm
        majorTaskId={majorTaskId}
        isOpen={isCreateDialogOpen}
        onClose={() => {
          setIsCreateDialogOpen(false);
          setEditingParticipant(null);
        }}
        onSuccess={() => {
          setIsCreateDialogOpen(false);
          setEditingParticipant(null);
          refetch();
        }}
        existingParticipants={participants}
        editData={editingParticipant}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              {t("majorTask.confirmDeleteParticipant")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("majorTask.participantDeleteConfirmation")}
              <br />
              <span className="font-medium text-red-600">
                {t("majorTask.deleteWarning")}
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => {
                setIsDeleteDialogOpen(false);
                setSelectedId(null);
              }}
              disabled={mutations.deleteParticipant.isPending}
            >
              {t("common.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={mutations.deleteParticipant.isPending}
              className="bg-red-600 hover:bg-red-700"
            >
              {mutations.deleteParticipant.isPending ? (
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
