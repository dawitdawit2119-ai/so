import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Calendar, Loader2, User } from "lucide-react";

import { GenericForm } from "@/performance-management/utils/generic-form";
import { FormField } from "@/performance-management/utils/shared-field-types";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/common/ui/card";

import { useGoal, useGoalMutations } from "../../hooks/useGoals";
import {
  usePlanYearById,
  usePlanYears,
} from "@/performance-management/hooks/usePlanYear";
import { useAuth } from "@/shared/context/AuthContext";

interface GoalFormValues {
  nameAm: string;
  nameEn: string;
  descriptionAm?: string;
  descriptionEn?: string;
  planYearId: string;
  weight: number;
}

export default function GoalForm() {
  const { user, selectedPositionId } = useAuth();
  const {
    id,
    yearId: pathYearId,
  } = useParams<{
    id: string;
    yearId?: string;
  }>();

  const isEdit = !!id;
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const queryYearId = searchParams.get("yearId");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const urlYearId = queryYearId || pathYearId;
  const { data: goal, isLoading: isLoadingGoal } = useGoal(id!);

  const { create, update } = useGoalMutations();
  const organizationId =
    user?.employee?.length && user.employee.length > 0
      ? user.employee[0].organizationId
      : undefined;

  const { data: currentPlanYearData } = usePlanYearById(urlYearId ?? "");
  const { data: planYearsData } = usePlanYears(organizationId ?? "", {
    take: 100,
  });

  // Resolve the user's current acting-as position (same logic as other OKR pages)
  const activePosition = useMemo(() => {
    const allPositions = (user?.employee ?? []).flatMap((emp) => emp.positions ?? []);
    return (
      allPositions.find(
        (p) => p.employeePositionId === selectedPositionId || p.id === selectedPositionId,
      ) ?? allPositions[0] ?? null
    );
  }, [user, selectedPositionId]);

  // The positionId to submit: on edit use the saved goal positionId, on create use active position
  const resolvedPositionId = isEdit ? goal?.positionId : activePosition?.id;

  // Display name for the read-only position badge
  const resolvedPositionName = useMemo(() => {
    if (isEdit && goal?.position) {
      return i18n.language === "am"
        ? (goal.position.name?.am || goal.position.name?.en)
        : (goal.position.name?.en || goal.position.name?.am);
    }
    if (activePosition) {
      return i18n.language === "am"
        ? (activePosition.name?.am || activePosition.name?.en)
        : (activePosition.name?.en || activePosition.name?.am);
    }
    return "";
  }, [isEdit, goal, activePosition, i18n.language]);

  // Plan year options
  const planYearOptions = useMemo(() => {
    if (urlYearId && currentPlanYearData?.data) {
      return [
        {
          value: currentPlanYearData.data.id,
          label: `${t("goals.planYear")} ${currentPlanYearData.data.year}`,
          icon: Calendar,
        },
      ];
    }

    const currentYear = new Date().getFullYear();
    const currentPlanYear = planYearsData?.data?.items?.find(
      (year: { id: string; year: number }) => year.year === currentYear,
    );

    if (currentPlanYear) {
      return [
        {
          value: currentPlanYear.id,
          label: `${t("goals.planYear")} ${currentPlanYear.year}`,
          icon: Calendar,
        },
      ];
    }

    return [];
  }, [urlYearId, currentPlanYearData, planYearsData, t]);

  const defaultValues = useMemo<Partial<GoalFormValues>>(
    () =>
      goal
        ? {
            nameAm: goal.name.am || "",
            nameEn: goal.name.en || "",
            descriptionAm: goal.description?.am || "",
            descriptionEn: goal.description?.en || "",
            planYearId: goal.planYearId,
            weight: goal.weight || 0,
          }
        : {
            planYearId: urlYearId || "",
            weight: 0,
          },
    [goal, urlYearId],
  );

  const form = useForm<GoalFormValues>({
    defaultValues: {
      nameAm: "",
      nameEn: "",
      descriptionAm: "",
      descriptionEn: "",
      planYearId: urlYearId || "",
      weight: 0,
    },
  });

  useEffect(() => {
    if (goal && !isLoadingGoal) {
      form.reset(defaultValues);
    }
  }, [goal, defaultValues, form, isLoadingGoal]);

  const onSubmit = async (values: GoalFormValues) => {
    setIsSubmitting(true);

    const payload = {
      name: {
        am: values.nameAm.trim(),
        en: values.nameEn.trim(),
      },
      description: {
        am: values.descriptionAm?.trim() || "",
        en: values.descriptionEn?.trim() || "",
      },
      planYearId: values.planYearId,
      positionId: resolvedPositionId || "",
      weight: Math.min(Math.max(Number(values.weight), 0), 100),
    };

    try {
      if (isEdit) {
        await update.mutateAsync({ id: id!, payload });
      } else {
        await create.mutateAsync(payload);
      }
      navigate(-1);
    } catch {
      // hook's onError handles error display
    } finally {
      setIsSubmitting(false);
    }
  };

  const fields: FormField<GoalFormValues>[] = [
    {
      name: "nameAm",
      label: t("goals.nameAmharic"),
      type: "text",
      required: true,
      placeholder: t("goals.enterNameAmharic"),
      colSpan: 6,
    },
    {
      name: "nameEn",
      label: t("goals.nameEnglish"),
      type: "text",
      required: true,
      placeholder: t("goals.enterNameEnglish"),
      colSpan: 6,
    },
    {
      name: "descriptionAm",
      label: t("goals.descriptionAmharic"),
      type: "textarea",
      placeholder: t("goals.enterDescriptionAmharic"),
      colSpan: 6,
      rows: 3,
    },
    {
      name: "descriptionEn",
      label: t("goals.descriptionEnglish"),
      type: "textarea",
      placeholder: t("goals.enterDescriptionEnglish"),
      colSpan: 6,
      rows: 3,
    },
    {
      name: "planYearId",
      icon: Calendar,
      label: t("goals.planYear"),
      type: "select",
      section: t("common.basicInformation"),
      options: planYearOptions,
      required: true,
      colSpan: 6,
      disabled: !!urlYearId,
    },
    {
      name: "weight",
      label: `${t("goals.weight")} (%)`,
      type: "number",
      required: true,
      min: 0,
      max: 100,
      step: "any",
      placeholder: t("goals.weightRange", "0-100"),
      colSpan: 6,
      section: t("common.basicInformation"),
      description: t("goals.weightDescription"),
    },
  ];

  if (isLoadingGoal && isEdit) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-green-600" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 max-w-4xl">
      <Card className="border shadow-sm">
        <CardHeader className="border-b">
          <CardTitle className="text-xl font-semibold text-gray-800">
            {isEdit ? t("goals.editGoal") : t("goals.createGoal")}
          </CardTitle>
          <p className="text-sm text-gray-500 mt-1">
            {t("goals.formDescription")}
          </p>
        </CardHeader>
        <CardContent className="p-6">
          {/* Position — read-only, always the user's active position */}
          <div className="mb-6 flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3">
            <User className="h-4 w-4 shrink-0 text-gray-500" />
            <div>
              <p className="text-xs text-gray-500">{t("goals.position")}</p>
              <p className="text-sm font-medium text-gray-900">
                {resolvedPositionName || "—"}
              </p>
            </div>
          </div>

          <GenericForm
            form={form}
            fields={fields}
            onSubmit={onSubmit}
            submitButtonText={
              isEdit ? t("goals.updateGoal") : t("goals.createGoal")
            }
            onCancel={() => navigate(-1)}
            isSubmitting={isSubmitting}
          />
        </CardContent>
      </Card>
    </div>
  );
}
