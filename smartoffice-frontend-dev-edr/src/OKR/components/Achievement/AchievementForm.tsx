// components/AchievementForm.tsx
import { useState, useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Target, FileText, TrendingUp, Loader2 } from "lucide-react";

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
import { Textarea } from "@/shared/common/ui/textarea";
import { Input } from "@/shared/common/ui/input";
import { toast } from "sonner";
import { Progress } from "@/shared/common/ui/progress";

import { useAchievementMutations, useExpectations, useAchievementValidation } from "../../hooks/useAchievement";
import { CreateAchievementDto } from "../../services/achievementApi";
import i18n from "@/i18n";
import { useParams } from "react-router-dom";
import { useExpectationsByPlanYear } from "@/OKR/hooks/useExpectations";
import { useLocalizedName } from "@/shared/common/localizedName";

interface AchievementFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  editData?: any;
  defaultExpectationId?: string;
}

export default function AchievementForm({
  isOpen,
  onClose,
  onSuccess,
  editData,
  defaultExpectationId,
}: AchievementFormProps) {
  const { t } = useTranslation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedExpectation, setSelectedExpectation] = useState<any>(null);
  const isEdit = !!editData;
  const { yearId } = useParams();
  const localizedName = useLocalizedName()
  
  const form = useForm<CreateAchievementDto>({
    defaultValues: {
      value: undefined,
      expectationId: defaultExpectationId || "",
      remark: "",
    },
  });

  const mutations = useAchievementMutations();
  const { data: expectationsResponse, isLoading: isLoadingExpectations } = useExpectationsByPlanYear(yearId as string);
  console.log("expectation Data ", expectationsResponse)
  const { validateAchievement } = useAchievementValidation();

  const expectationId = form.watch("expectationId");
  const achievementValue = form.watch("value");

  // Extract expectations from response
  const expectations = useMemo(() => {
    if (!expectationsResponse?.items) return [];
    return expectationsResponse.items.map((emp) => ({
      id: emp.id,
      name: emp.detailTask?.name,
      targetValue: emp.expectedValue,
      currentValue: emp.currentValue,
    }));
  }, [expectationsResponse]);

  // Update selected expectation when expectationId changes
  useEffect(() => {
    if (expectationId && expectations.length > 0) {
      const expectation = expectations.find((exp: any) => exp.id === expectationId);
      setSelectedExpectation(expectation || null);
    } else {
      setSelectedExpectation(null);
    }
  }, [expectationId, expectations]);

  // Load edit data
  useEffect(() => {
    if (editData) {
      form.reset({
        value: editData.value || 0,
        expectationId: editData.expectationId || "",
        remark: editData.remark || "",
      });
    } else if (defaultExpectationId) {
      form.setValue("expectationId", defaultExpectationId);
    }
  }, [editData, defaultExpectationId, form]);

  // Calculate progress percentage
  const calculateProgress = () => {
    if (!selectedExpectation || !selectedExpectation.targetValue) return 0;
    const targetValue = selectedExpectation.targetValue;
    const currentValue = selectedExpectation.currentValue || 0;
    const newValue = achievementValue || 0;
    
    // For editing, subtract old value and add new value
    let totalValue = currentValue;
    if (isEdit && editData) {
      totalValue = totalValue - editData.value + newValue;
    } else {
      totalValue = totalValue + newValue;
    }
    
    return Math.min((totalValue / targetValue) * 100, 100);
  };

  const onSubmit = async (values: CreateAchievementDto) => {
    setIsSubmitting(true);

    try {
      // Validate achievement value
      const validation = validateAchievement(values.value, selectedExpectation);
      if (!validation.isValid) {
        toast.error(validation.message);
        setIsSubmitting(false);
        return;
      }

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
          value: undefined,
          expectationId: defaultExpectationId || "",
          remark: "",
        });
      }
    } catch {
      // hook's onError handles error display
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            {isEdit ? t("achievement.editAchievement") : t("achievement.createAchievement")}
          </DialogTitle>
          <DialogDescription>
            {t("achievement.formDescription")}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Expectation Selection */}
            <FormField
              control={form.control}
              name="expectationId"
              rules={{ required: t("achievement.expectationRequired") }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4" />
                    {t("achievement.expectation")} *
                  </FormLabel>
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={isSubmitting || isLoadingExpectations || !!defaultExpectationId}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t("achievement.selectExpectation")} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {expectations.map((expectation: any) => (
                        <SelectItem key={expectation.id} value={expectation.id}>
                          {i18n.language === "am" ? expectation.name?.am : expectation.name?.en}
                          {expectation.targetValue && ` (Target: ${expectation.targetValue})`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Achievement Value */}
            <FormField
              control={form.control}
              name="value"
              rules={{
                required: t("achievement.valueRequired"),
                min: { value: 0.01, message: t("achievement.valuePositive") },
              }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2">
                    <Target className="w-4 h-4" />
                    {t("achievement.value")} *
                  </FormLabel>
                  <FormControl>
                    <div className="space-y-2">
                      <Input
                        type="number"
                        step="0.01"
                        min="0.01"
                        placeholder={t("achievement.valuePlaceholder")}
                        {...field}
                        value={field.value || ""}
                        onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                        disabled={isSubmitting}
                        className="w-full"
                      />
                      {selectedExpectation?.targetValue && (
                        <div className="text-sm text-gray-600">
                          {t("achievement.targetValue")}: {selectedExpectation.targetValue}
                        </div>
                      )}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Progress Visualization */}
            {selectedExpectation && selectedExpectation.targetValue && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">{t("achievement.progress")}</span>
                  <span className="font-medium">{calculateProgress().toFixed(1)}%</span>
                </div>
                <Progress value={calculateProgress()} className="h-2" />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>
                    {t("achievement.current")}: {selectedExpectation.currentValue || 0}
                  </span>
                  <span>
                    {t("achievement.afterAdd")}: {(selectedExpectation.currentValue || 0) + (achievementValue || 0) - (isEdit ? editData.value : 0)}
                  </span>
                </div>
              </div>
            )}

            {/* Remark */}
            <FormField
              control={form.control}
              name="remark"
              rules={{ required: t("achievement.remarkRequired") }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    {t("achievement.remark")} *
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder={t("achievement.remarkPlaceholder")}
                      className="min-h-[100px]"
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
                  t("achievement.updateAchievement")
                ) : (
                  t("achievement.createAchievement")
                )}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}