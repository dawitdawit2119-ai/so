// components/OkrReportDetailForm.tsx
import { useState, useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router-dom";
import { FileText, Briefcase, Loader2, Target } from "lucide-react";

import { Button } from "@/shared/common/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/shared/common/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/shared/common/ui/form";
import { Textarea } from "@/shared/common/ui/textarea";
import { toast } from "sonner";

import { useOkrReportDetailMutations } from "../../hooks/useOkrReportDetails";
import { CreateOkrReportDetailDto } from "../../services/reportsService";
import { fetchDetailTasksByPlanYear } from "../../services/api/detailTaskService";
import { useLocalizedName } from "@/shared/common/localizedName";

interface OkrReportDetailFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  editData?: any;
  reportId: string;
  reportInfo?: {
    timeframe: string;
    year: number;
    month?: number;
    week?: number;
  };
}

export default function OkrReportDetailForm({
  isOpen,
  onClose,
  onSuccess,
  editData,
  reportId,
  reportInfo,
}: OkrReportDetailFormProps) {
  const { t } = useTranslation();
  const { yearId } = useParams<{ yearId: string }>();
  const localizedName = useLocalizedName();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [detailTasks, setDetailTasks] = useState<any[]>([]);
  const [isLoadingTasks, setIsLoadingTasks] = useState(false);
  const isEdit = !!editData;
  // Fetch detail tasks by yearId
  useEffect(() => {
    if (isOpen && yearId) {
      setIsLoadingTasks(true);
      fetchDetailTasksByPlanYear(yearId)
        .then((response) => {
          setDetailTasks(response.items || []);
        })
        .catch((error) => {
          console.error("Error fetching detail tasks:", error);
          toast.error(t("okrReportDetail.failedToLoadTasks"));
        })
        .finally(() => setIsLoadingTasks(false));
    }
  }, [isOpen, yearId, t]);

  // Convert detail tasks to options
  const detailTaskOptions = useMemo(() => {
    return detailTasks.map((task) => ({
      id: task.id,
      label: localizedName(task.name),
    }));
  }, [detailTasks, localizedName]);
console.log("detail task options ", detailTaskOptions)
  const form = useForm<CreateOkrReportDetailDto>({
    defaultValues: {
      reportId,
      detailTaskId: "",
      remarks: "",
    },
  });

  const mutations = useOkrReportDetailMutations();

  useEffect(() => {
    if (editData) {
      form.reset({
        reportId: editData.reportId || reportId,
        detailTaskId: editData.detailTaskId || "",
        remarks: editData.remarks || "",
      });
    } else {
      form.reset({
        reportId,
        detailTaskId: "",
        remarks: "",
      });
    }
  }, [editData, reportId, form]);

  const onSubmit = async (values: CreateOkrReportDetailDto) => {
    setIsSubmitting(true);

    try {
      if (isEdit) {
        await mutations.update.mutateAsync({
          id: editData.id,
          data: values,
        });
      } else {
        await mutations.create.mutateAsync(values);
      }

      onSuccess();
      if (!isEdit) {
        form.reset({
          reportId,
          detailTaskId: "",
          remarks: "",
        });
      }
    } catch {
      // hook's onError handles error display
    } finally {
      setIsSubmitting(false);
    }
  };

  const getPeriodText = () => {
    if (!reportInfo) return "";
    
    const { timeframe, year, month, week } = reportInfo;
    switch (timeframe) {
      case "weekly":
        return `${t("common.year")} ${year}, ${t("okrReport.week")} ${week}${
          month ? `, ${t(`common.month${month}`)}` : ""
        }`;
      case "monthly":
        return `${t("common.year")} ${year}, ${t(`common.month${month}`)}`;
      case "yearly":
        return `${t("common.year")} ${year}`;
      default:
        return "";
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            {isEdit
              ? t("okrReportDetail.editDetail")
              : t("okrReportDetail.createDetail")}
          </DialogTitle>
          <DialogDescription>
            {t("okrReportDetail.formDescription")}
            {reportInfo && (
              <div className="mt-2 p-2 bg-blue-50 rounded-md">
                <div className="flex items-center gap-2 text-sm">
                  <Target className="w-3 h-3" />
                  <span className="font-medium">{getPeriodText()}</span>
                </div>
              </div>
            )}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Detail Task Selection */}
            <FormField
              control={form.control}
              name="detailTaskId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2">
                    <Briefcase className="w-4 h-4" />
                    {t("okrReportDetail.detailTask")} *
                  </FormLabel>
                  <FormControl>
                    <select
                      className="w-full h-10 px-3 py-2 border border-gray-300 rounded-md bg-white"
                      value={field.value}
                      onChange={field.onChange}
                      disabled={isSubmitting || isLoadingTasks}
                    >
                      <option value="">
                        {isLoadingTasks
                          ? t("common.loading")
                          : t("okrReportDetail.selectTask")}
                      </option>
                      {detailTaskOptions.map((task) => (
                        <option key={task.id} value={task.id}>
                          {task.label}
                        </option>
                      ))}
                    </select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Remarks */}
            <FormField
              control={form.control}
              name="remarks"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("okrReportDetail.remarks")} *</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder={t("okrReportDetail.remarksPlaceholder")}
                      className="min-h-[120px]"
                      {...field}
                      disabled={isSubmitting}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={isSubmitting}>
                {t("common.cancel")}
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-primary hover:bg-primary-700">
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    {t("common.saving")}
                  </>
                ) : isEdit ? (
                  t("okrReportDetail.updateDetail")
                ) : (
                  t("okrReportDetail.createDetail")
                )}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}