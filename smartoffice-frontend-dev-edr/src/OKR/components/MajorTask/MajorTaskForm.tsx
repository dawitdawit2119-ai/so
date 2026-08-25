import { useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Target, Loader2, Users } from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

import { GenericForm } from "@/performance-management/utils/generic-form";
import { FormField } from "@/performance-management/utils/shared-field-types";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/common/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/shared/common/ui/tabs";
import { Badge } from "@/shared/common/ui/badge";

import {
  useMajorTask,
  useMajorTaskMutations,
  useMajorTasksParticipant,
} from "../../hooks/useMajorTasks";
import { createMajorTaskParticipant } from "../../services/majorTaskApi";
import { useGoals } from "../../hooks/useGoals";
import MajorTaskParticipantList from "./MajorTaskParticipantList";
import useSettings from "@/record-management/components/hooks/useSettings";
import { useLocalizedName } from "@/shared/common/localizedName";

interface MajorTaskFormValues {
  nameAm: string;
  nameEn: string;
  descriptionAm?: string;
  descriptionEn?: string;
  goalId: string;
  weight: number;
  participants?: string[];
}

interface MajorTaskFormProps {
  goalId?: string;
  yearId?: string;
  onSuccess?: () => void;
}

// Inner component — only mounts after data is ready so useForm gets correct defaults immediately
function MajorTaskFormContent({
  majorTask,
  goalsResponse,
  participantsData,
  immedateChildResponse,
  id,
  isEdit,
  propGoalId,
  onSuccess,
  urlGoalId,
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  majorTask: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  goalsResponse: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  participantsData: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  immedateChildResponse: any[];
  id?: string;
  isEdit: boolean;
  propGoalId?: string;
  onSuccess?: () => void;
  urlGoalId: string;
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const localizedName = useLocalizedName();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("details");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const mutations = useMajorTaskMutations();

  const form = useForm<MajorTaskFormValues>({
    defaultValues: majorTask
      ? {
          nameAm: majorTask.name.am || "",
          nameEn: majorTask.name.en || "",
          descriptionAm: majorTask.description?.am || "",
          descriptionEn: majorTask.description?.en || "",
          goalId: majorTask.goalId,
          weight: majorTask.weight || 0,
          participants:
            majorTask.majorTaskParticipants?.map(
              (p: { positionId: string }) => p.positionId,
            ) || [],
        }
      : {
          nameAm: "",
          nameEn: "",
          descriptionAm: "",
          descriptionEn: "",
          goalId: urlGoalId || "",
          weight: 0,
          participants: [],
        },
  });

  const participantStats = useMemo(() => {
    if (!participantsData) return { total: 0, totalWeight: 0 };
    const items = participantsData.data?.items || participantsData.items || [];
    return {
      total: items.length,
      totalWeight: items.reduce(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (sum: number, participant: any) => sum + (participant.weight || 0),
        0,
      ),
    };
  }, [participantsData]);

  const onSubmit = async (values: MajorTaskFormValues) => {
    if (!values.participants) {
      toast.error(
        t("majorTask.participantRequired", "Select at least one participant"),
      );
      return;
    }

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
      goalId: values.goalId,
      participants: Array.isArray(values.participants)
        ? values.participants
        : [values.participants],
      weight: Math.min(Math.max(Number(values.weight), 0), 100),
    };

    try {
      if (isEdit) {
        await mutations.update.mutateAsync({ id: id!, payload });
        navigate(-1);
      } else {
        const created = await mutations.create.mutateAsync(payload);
        const majorTaskId = created?.id;
        const existingParticipantIds = new Set(
          (created?.majorTaskParticipants ?? []).map(
            (participant: { positionId: string }) => participant.positionId,
          ),
        );
        const missingParticipantIds = [values.participants]?.filter(
          (positionId) => !existingParticipantIds.has(positionId),
        );

        if (majorTaskId && missingParticipantIds.length > 0) {
          await Promise.all(
            missingParticipantIds?.map((positionId) =>
              createMajorTaskParticipant({ majorTaskId, positionId }),
            ),
          );
          queryClient.invalidateQueries({
            queryKey: ["majorTasks-participants"],
          });
        }

        onSuccess?.();
        if (!onSuccess) navigate(-1);
      }
    } catch {
      // hook's onError handles error display
    } finally {
      setIsSubmitting(false);
    }
  };

  const resolvedGoalIdForDisplay = urlGoalId || majorTask?.goalId || "";
  const goalName = goalsResponse
    ? (goalsResponse.data?.items || goalsResponse.items || []).find(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (g: any) => g.id === resolvedGoalIdForDisplay,
      )?.name?.en ||
      majorTask?.goal?.name?.en ||
      t("majorTask.goal")
    : t("majorTask.loadingGoal");

  const goalOptions = useMemo(() => {
    const items = goalsResponse?.data?.items || goalsResponse?.items || [];
    return items.map((goal: any) => ({
      value: goal.id,
      label: goal.name.en || goal.name.am || goal.id,
    }));
  }, [goalsResponse]);

  const positionOptions =
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    immedateChildResponse?.map((position: any) => ({
      value: position.id,
      label: localizedName(position.name),
    })) || [];

  const fields: FormField<MajorTaskFormValues>[] = [
    {
      name: "nameAm",
      label: t("majorTask.nameAmharic"),
      type: "text",
      required: true,
      placeholder: t("majorTask.enterNameAmharic"),
      colSpan: 6,
    },
    {
      name: "nameEn",
      label: t("majorTask.nameEnglish"),
      type: "text",
      required: true,
      placeholder: t("majorTask.enterNameEnglish"),
      colSpan: 6,
    },
    {
      name: "descriptionAm",
      label: t("majorTask.descriptionAmharic"),
      type: "textarea",
      placeholder: t("majorTask.enterDescriptionAmharic"),
      colSpan: 6,
      rows: 3,
    },
    {
      name: "descriptionEn",
      label: t("majorTask.descriptionEnglish"),
      type: "textarea",
      placeholder: t("majorTask.enterDescriptionEnglish"),
      colSpan: 6,
      rows: 3,
    },
    {
      name: "goalId",
      icon: Target,
      label: t("majorTask.goal"),
      type: "select",
      required: true,
      options: goalOptions,
      colSpan: 6,
      disabled: !!propGoalId,
      description: t("majorTask.goalDescription"),
    },
    {
      name: "participants",
      icon: Users,
      label: t("majorTask.participants"),
      type: "select",
      required: true,
      options: positionOptions,
      colSpan: 12,
      placeholder: t(
        "majorTask.selectParticipants",
        "Select one or more participants",
      ),
      description: t(
        "majorTask.selectMultipleParticipantsHint",
        "You can assign multiple participants to this major task",
      ),
    },
    {
      name: "weight",
      label: `${t("majorTask.weight")} (%)`,
      type: "number",
      required: true,
      min: 0,
      max: 100,
      step: "any",
      placeholder: "0-100",
      colSpan: 4,
      description: t("majorTask.weightDescription"),
    },
  ];

  return (
    <div className="container mx-auto py-6 max-w-6xl">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              {isEdit
                ? t("majorTask.editMajorTask")
                : t("majorTask.createMajorTask")}
            </h1>
            {goalName && goalName !== t("majorTask.loadingGoal") && (
              <p className="text-sm text-gray-600 mt-1">
                {t("majorTask.forGoal")}:
                <span className="font-medium text-primary-600 ml-1">
                  {goalName}
                </span>
              </p>
            )}
          </div>
          {isEdit && (
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Badge
                  variant="outline"
                  className="bg-green-50 text-primary-700 border-green-200"
                >
                  <Users className="w-3 h-3 mr-1" />
                  {t("majorTask.participants")}: {participantStats.total}
                </Badge>
                <Badge
                  variant="outline"
                  className="bg-green-50 text-green-700 border-green-200"
                >
                  {t("majorTask.participantWeight")}:{" "}
                  {participantStats.totalWeight}%
                </Badge>
              </div>
            </div>
          )}
        </div>
      </div>

      {isEdit ? (
        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="space-y-6"
        >
          <TabsList className="grid w-full grid-cols-2 max-w-md">
            <TabsTrigger value="details" className="flex items-center gap-2">
              <Target className="w-4 h-4" />
              {t("majorTask.details")}
            </TabsTrigger>
            <TabsTrigger
              value="participants"
              className="flex items-center gap-2"
            >
              <Users className="w-4 h-4" />
              {t("majorTask.participants")}
              <Badge variant="secondary" className="ml-2 h-5 w-5 p-0 text-xs">
                {participantStats.total}
              </Badge>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="details">
            <Card className="border shadow-sm">
              <CardHeader className="border-b">
                <CardTitle className="text-lg font-semibold text-gray-800">
                  {t("majorTask.taskDetails")}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <GenericForm
                  form={form}
                  fields={fields}
                  onSubmit={onSubmit}
                  submitButtonText={t("majorTask.updateMajorTask")}
                  onCancel={() => navigate(-1)}
                  isSubmitting={isSubmitting}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="participants">
            <MajorTaskParticipantList
              majorTaskId={id!}
              onBack={() => setActiveTab("details")}
            />
          </TabsContent>
        </Tabs>
      ) : (
        <Card className="border shadow-sm">
          <CardHeader className="border-b">
            <CardTitle className="text-xl font-semibold text-gray-800">
              {t("majorTask.createMajorTask")}
            </CardTitle>
            <p className="text-sm text-gray-500">
              {t("majorTask.formDescription")}
            </p>
          </CardHeader>
          <CardContent className="p-6">
            <GenericForm
              form={form}
              fields={fields}
              onSubmit={onSubmit}
              submitButtonText={t("majorTask.createMajorTask")}
              onCancel={onSuccess ? onSuccess : () => navigate(-1)}
              isSubmitting={isSubmitting}
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default function MajorTaskForm({
  goalId: propGoalId,
  onSuccess,
}: MajorTaskFormProps) {
  const { id, yearId } = useParams<{ id?: string; yearId: string }>();
  const isEdit = Boolean(id && !propGoalId);
  const [searchParams] = useSearchParams();

  const resolvedGoalId = propGoalId || searchParams.get("goalId") || "";

  const { data: majorTask, isLoading: isLoadingMajorTask } = useMajorTask(id!);
  const { data: goalsResponse, isLoading: isLoadingGoals } = useGoals(yearId!);
  const { data: participantsData } = useMajorTasksParticipant(id!, {
    skip: 0,
    take: 50,
  });
  const { immedateChildResponse } = useSettings();

  if ((isLoadingMajorTask && isEdit) || isLoadingGoals) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
      </div>
    );
  }

  return (
    <MajorTaskFormContent
      key={majorTask?.id || "create"}
      majorTask={majorTask}
      goalsResponse={goalsResponse}
      participantsData={participantsData}
      immedateChildResponse={immedateChildResponse || []}
      id={id}
      isEdit={isEdit}
      propGoalId={propGoalId}
      onSuccess={onSuccess}
      urlGoalId={resolvedGoalId}
    />
  );
}
