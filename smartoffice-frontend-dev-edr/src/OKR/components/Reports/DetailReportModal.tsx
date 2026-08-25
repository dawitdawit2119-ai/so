// components/OkrReportDetailsModal.tsx
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  X,
  FileText,
  PlusCircle,
  Edit,
  Trash2,
  ChevronLeft,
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

import { useOkrReportDetailsByReport, useOkrReportDetailMutations } from "../../hooks/useOkrReportDetails";
import OkrReportDetailForm from "./DetailReportForm";
import Loader from "@/record-management/components/Loader/loader";

interface OkrReportDetailsModalProps {
  report: any;
  isOpen: boolean;
  onClose: () => void;
}

export default function OkrReportDetailsModal({
  report,
  isOpen,
  onClose,
}: OkrReportDetailsModalProps) {
  const { t } = useTranslation();

  const [pageIndex, setPageIndex] = useState(0);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedDetail, setSelectedDetail] = useState<any>(null);

  const pageSize = 10;

  // Fetch report details
  const {
    data: detailsResponse,
    isLoading,
    refetch,
  } = useOkrReportDetailsByReport(report.id, {
    skip: pageIndex * pageSize,
    take: pageSize,
  });

  const mutations = useOkrReportDetailMutations();

  // Extract details from response
  const details = detailsResponse?.items || [];
  const totalCount = detailsResponse?.count || 0;

  // Handle delete
  const handleDelete = () => {
    if (!selectedDetail) return;

    mutations.delete.mutate(selectedDetail.id, {
      onSuccess: () => {
        setIsDeleteDialogOpen(false);
        setSelectedDetail(null);
        refetch();
      },
    });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getTimeframeBadgeVariant = (timeframe: string) => {
    switch (timeframe) {
      case "weekly":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "monthly":
        return "bg-green-50 text-primary-700 border-green-200";
      case "yearly":
        return "bg-purple-50 text-purple-700 border-purple-200";
      default:
        return "bg-gray-50 text-gray-700";
    }
  };

  const getMonthName = (month: number) => {
    const monthNames = [
      t("common.january"),
      t("common.february"),
      t("common.march"),
      t("common.april"),
      t("common.may"),
      t("common.june"),
      t("common.july"),
      t("common.august"),
      t("common.september"),
      t("common.october"),
      t("common.november"),
      t("common.december"),
    ];
    return monthNames[month - 1] || "";
  };

  const getPeriodText = () => {
    const { timeframe, year, month, week } = report;
    switch (timeframe) {
      case "weekly":
        return `${t("common.year")} ${year}, ${t("okrReport.week")} ${week}${
          month ? `, ${getMonthName(month)}` : ""
        }`;
      case "monthly":
        return `${t("common.year")} ${year}, ${getMonthName(month)}`;
      case "yearly":
        return `${t("common.year")} ${year}`;
      default:
        return "";
    }
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden flex flex-col p-0">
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
                    <FileText className="w-5 h-5" />
                    {t("okrReport.reportDetails")}
                  </DialogTitle>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge
                      variant="outline"
                      className={getTimeframeBadgeVariant(report.timeframe)}>
                      {t(`okrReport.timeframe.${report.timeframe}`)}
                    </Badge>
                    <span className="text-sm text-gray-600">
                      {getPeriodText()}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  onClick={() => setIsCreateModalOpen(true)}
                  className="flex items-center gap-2 bg-primary hover:bg-primary-700">
                  <PlusCircle className="w-4 h-4" />
                  {t("okrReportDetail.addDetail")}
                </Button>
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
            {/* Details List */}
            {isLoading ? (
              <div className="flex justify-center items-center h-48">
                <Loader />
              </div>
            ) : details.length === 0 ? (
              <div className="text-center py-12">
                <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <FileText className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {t("okrReportDetail.noDetailsFound")}
                </h3>
                <p className="text-gray-500 mb-6 max-w-md mx-auto">
                  {t("okrReportDetail.getStarted")}
                </p>
                <Button
                  onClick={() => setIsCreateModalOpen(true)}
                  className="bg-primary hover:bg-primary-700">
                  <PlusCircle className="w-4 h-4 mr-2" />
                  {t("okrReportDetail.createFirstDetail")}
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {details.map((detail: any) => (
                  <div
                    key={detail.id}
                    className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-semibold text-gray-800">
                            {detail.detailTask?.name?.en ||
                              detail.detailTask?.name?.am ||
                              t("okrReportDetail.unknownTask")}
                          </h4>
                          <Badge variant="outline" className="text-xs">
                            {formatDate(detail.createdAt)}
                          </Badge>
                        </div>
                        <p className="text-gray-600 whitespace-pre-wrap">
                          {detail.remarks}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 ml-4">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setSelectedDetail(detail);
                            setIsEditModalOpen(true);
                          }}
                          className="h-8 w-8 hover:bg-primary-50 hover:text-primary-600">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setSelectedDetail(detail);
                            setIsDeleteDialogOpen(true);
                          }}
                          className="h-8 w-8 hover:bg-red-50 hover:text-red-600">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Pagination */}
            {totalCount > pageSize && (
              <div className="flex justify-between items-center mt-6 pt-4 border-t">
                <div className="text-sm text-gray-600">
                  {t("common.showing")} {Math.min(pageSize, details.length)}{" "}
                  {t("common.of")} {totalCount} {t("okrReportDetail.details")}
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setPageIndex(Math.max(0, pageIndex - 1))}
                    disabled={pageIndex === 0}>
                    {t("common.previous")}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setPageIndex(pageIndex + 1)}
                    disabled={details.length < pageSize}>
                    {t("common.next")}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Create Detail Modal */}
      <OkrReportDetailForm
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={() => {
          setIsCreateModalOpen(false);
          refetch();
        }}
        reportId={report.id}
        reportInfo={report}
      />

      {/* Edit Detail Modal */}
      {selectedDetail && (
        <OkrReportDetailForm
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setSelectedDetail(null);
          }}
          onSuccess={() => {
            setIsEditModalOpen(false);
            setSelectedDetail(null);
            refetch();
          }}
          editData={selectedDetail}
          reportId={report.id}
          reportInfo={report}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t("okrReportDetail.confirmDelete")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("okrReportDetail.deleteConfirmation")}
              <br />
              <span className="font-medium text-red-600">
                {t("okrReportDetail.deleteWarning")}
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => {
                setIsDeleteDialogOpen(false);
                setSelectedDetail(null);
              }}
              disabled={mutations.delete.isPending}>
              {t("common.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={mutations.delete.isPending}
              className="bg-red-600 hover:bg-red-700">
              {mutations.delete.isPending ? (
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