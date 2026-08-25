// components/OkrReportForm.tsx
import { useState, useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router-dom";
import { Calendar, CalendarRange, Loader2 } from "lucide-react";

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/common/ui/select";
import { useOkrReportMutations } from "../../hooks/useOkrReports";
import { usePlanYearById, usePlanYears } from "@/performance-management/hooks/usePlanYear";
import { CreateOkrReportDto } from "../../services/reportsService";
import { useAuth } from "@/shared/context/AuthContext";

interface OkrReportFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  editData?: any;
}

export default function OkrReportForm({
  isOpen,
  onClose,
  onSuccess,
  editData,
}: OkrReportFormProps) {
  const { t } = useTranslation();
  const { yearId } = useParams<{ yearId: string }>();
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isEdit = !!editData;
  // Get organization ID from user
  const organizationId =
    user?.employee && user.employee.length > 0
      ? user.employee[0].organizationId
      : undefined;

  // Fetch the plan year to get the actual year value
  const { data: planYearData } = usePlanYearById(yearId ?? "");

  // Fetch all plan years for year options
  const { data: planYearsData } = usePlanYears(organizationId ?? "", {
    take: 100,
  });

  const defaultYear = useMemo(() => {
    return planYearData?.data?.id || yearId || "";
  }, [planYearData, yearId]);

  // Generate year options from fetched plan years
  const yearOptions = useMemo(() => {
    if (planYearsData?.data?.items) {
      return planYearsData.data.items.map((year: any) => ({
        value: year.id,
        label: (year.year as number).toString(),
        yearNumber: year.year as number,
      }));
    }
    return [];
  }, [planYearsData]);

  // Get the year number from selected plan year ID
  const getYearNumber = (planYearId: string) => {
    const selected = yearOptions.find((opt: any) => opt.value === planYearId);
    return selected?.yearNumber || new Date().getFullYear();
  };

  const form = useForm<CreateOkrReportDto>({
    defaultValues: {
      timeframe: "weekly",
      year: defaultYear as any,
      month: 1,
      week: 1,
    },
  });

  const mutations = useOkrReportMutations();
  const timeframe = form.watch("timeframe");

  useEffect(() => {
    if (editData) {
      form.reset({
        timeframe: editData.timeframe || "weekly",
        year: editData.year || defaultYear,
        month: editData.month || 1,
        week: editData.week || 1,
      });
    } else if (defaultYear) {
      form.reset({
        timeframe: "weekly",
        year: defaultYear,
        month: 1,
        week: 1,
      });
    }
  }, [editData, form, defaultYear]);
  console.log("default year", defaultYear)

  const onSubmit = async (values: CreateOkrReportDto) => {
    setIsSubmitting(true);

    try {
      const payload = {
        ...values,
        year: getYearNumber(values.year as any),
        planYearId: yearId || values.planYearId,
      };

      if (isEdit) {
        await mutations.update.mutateAsync({
          id: editData.id,
          data: payload,
        });
      } else {
        await mutations.create.mutateAsync(payload);
      }

      onSuccess();
      if (!isEdit) {
        form.reset({
          timeframe: "weekly",
          year: defaultYear,
          month: 1,
          week: 1,
        });
      }
    } catch {
      // hook's onError handles error display
    } finally {
      setIsSubmitting(false);
    }
  };

  // Timeframe options
  const timeframeOptions = [
    { value: "weekly", label: t("okrReport.timeframe.weekly") },
    { value: "monthly", label: t("okrReport.timeframe.monthly") },
    { value: "yearly", label: t("okrReport.timeframe.yearly") },
  ];

  // Month options
  const monthOptions = [
    { value: 5, label: t("common.january") },
    { value: 6, label: t("common.february") },
    { value: 7, label: t("common.march") },
    { value: 8, label: t("common.april") },
    { value: 9, label: t("common.may") },
    { value: 10, label: t("common.june") },
    { value: 11, label: t("common.july") },
    { value: 12, label: t("common.august") },
    { value: 1, label: t("common.september") },
    { value: 2, label: t("common.october") },
    { value: 3, label: t("common.november") },
    { value: 4, label: t("common.december") },
  ];

  // Week options (1-52)
  const weekOptions = () =>
    Array.from({ length: 4 }, (_, i) => ({
      value: i + 1,
      label: t("okrReport.week") + " " + (i + 1),
    }));

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarRange className="w-5 h-5" />
            {isEdit ? t("okrReport.editReport") : t("okrReport.createReport")}
          </DialogTitle>
          <DialogDescription>
            {t("okrReport.formDescription")}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Timeframe Selection */}
            <FormField
              control={form.control}
              name="timeframe"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2">
                    <CalendarRange className="w-4 h-4" />
                    {t("okrReport.frame")} *
                  </FormLabel>
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={isSubmitting}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue
                          placeholder={t("okrReport.selectTimeframe")}
                        />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {timeframeOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Year Selection */}
            <FormField
              control={form.control}
              name="year"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    {t("okrReport.year")} *
                  </FormLabel>
                  <Select
                    value={field.value?.toString() || ""}
                    onValueChange={field.onChange}
                    disabled={isSubmitting}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t("okrReport.selectYear")} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {yearOptions.map((option: { value: string; label: string }) => (
                        <SelectItem
                          key={option.value}
                          value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Conditional Fields based on Timeframe */}
            {timeframe === "weekly" && (
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="month"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("okrReport.month")}</FormLabel>
                      <Select
                        value={field.value?.toString()}
                        onValueChange={(value) =>
                          field.onChange(parseInt(value))
                        }
                        disabled={isSubmitting}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue
                              placeholder={t("okrReport.selectMonth")}
                            />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {monthOptions.map((option) => (
                            <SelectItem
                              key={option.value}
                              value={option.value.toString()}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="week"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("okrReport.week")} *</FormLabel>
                      <Select
                        value={field.value?.toString()}
                        onValueChange={(value) =>
                          field.onChange(parseInt(value))
                        }
                        disabled={isSubmitting}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue
                              placeholder={t("okrReport.selectWeek")}
                            />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {weekOptions().map((option) => (
                            <SelectItem
                              key={option.value}
                              value={option.value.toString()}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            {timeframe === "monthly" && (
              <FormField
                control={form.control}
                name="month"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("okrReport.month")} *</FormLabel>
                    <Select
                      value={field.value?.toString()}
                      onValueChange={(value) => field.onChange(parseInt(value))}
                      disabled={isSubmitting}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder={t("okrReport.selectMonth")} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {monthOptions.map((option) => (
                          <SelectItem
                            key={option.value}
                            value={option.value.toString()}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {timeframe === "yearly" && (
              <div className="p-3 bg-gray-50 rounded-md border">
                <p className="text-sm text-gray-600">
                  {t("okrReport.yearlyReportInfo")}
                </p>
              </div>
            )}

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
                  t("okrReport.updateReport")
                ) : (
                  t("okrReport.createReport")
                )}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}