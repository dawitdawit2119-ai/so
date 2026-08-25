import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useParams, useNavigate } from "react-router-dom";
import { useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ClipboardList, Weight, FileText, ArrowLeft, Users } from "lucide-react";

import { GenericForm } from "@/performance-management/utils/generic-form";
import { FormField } from "@/performance-management/utils/shared-field-types";
import { Button } from "@/shared/common/ui/button";
import {
  useAdditionalTask,
  useCreateAdditionalTask,
  useUpdateAdditionalTask,
} from "../../hooks/useAdditionalTasks";
import {
  resolveDetailTaskParticipantIds,
  buildParticipantSelectOptions,
  type DetailTaskParticipant,
} from "../../services/api/detailTaskService";
import {
  AdditionalTaskTimeSpan,
  type AdditionalTask,
} from "../../services/api/additionalTaskService";
import { useParticipantEmployees } from "../../hooks/useEmployees";
import { useAuth } from "@/shared/context/AuthContext";

const getLocalizedName = (
  name: { am: string; en: string },
  language: string = "en",
) => (language === "am" ? name.am : name.en);

export interface AdditionalTaskFormValues {
  nameAm: string;
  nameEn: string;
  descriptionAm: string;
  descriptionEn: string;
  weight: string;
  timeSpan: AdditionalTaskTimeSpan;
  participants: string[];
}

const EMPTY_FORM_VALUES: AdditionalTaskFormValues = {
  nameAm: "",
  nameEn: "",
  descriptionAm: "",
  descriptionEn: "",
  weight: "",
  timeSpan: "yearly",
  participants: [],
};

const TIME_SPAN_OPTIONS: AdditionalTaskTimeSpan[] = [
  "yearly",
  "quarterly",
  "monthly",
  "weekly",
  "daily",
];

interface AdditionalTaskFormContentProps {
  initialValues: AdditionalTaskFormValues;
  isEdit: boolean;
  taskId?: string;
  yearId?: string;
  linkedParticipants?: Array<DetailTaskParticipant | string>;
  userPositions?: Array<{ id: string; employeePositionId: string }>;
}

function AdditionalTaskFormContent({
  initialValues,
  isEdit,
  taskId,
  yearId,
  linkedParticipants,
  userPositions,
}: AdditionalTaskFormContentProps) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { user, selectedPositionId } = useAuth();

  const currentUserEmployeePositionId = useMemo(() => {
    const positions =
      user?.employee?.flatMap((employee) => employee.positions ?? []) ?? [];
    const active =
      positions.find(
        (position) =>
          position.employeePositionId === selectedPositionId ||
          position.id === selectedPositionId,
      ) ?? positions[0];
    return active?.employeePositionId ?? null;
  }, [user, selectedPositionId]);

  const { data: employees } = useParticipantEmployees();
  const createMutation = useCreateAdditionalTask();
  const updateMutation = useUpdateAdditionalTask();

  const participantOptions = useMemo(
    () =>
      buildParticipantSelectOptions({
        employees: employees?.items,
        currentUserEmployeePositionId,
        selectedParticipantIds: initialValues.participants,
        rawParticipants: linkedParticipants,
        selfLabel: t("detailTask.self", "Self"),
        language: i18n.language,
        unknownParticipantLabel: t(
          "detailTask.unknownParticipant",
          "Unknown participant",
        ),
        userPositions,
      }),
    [
      employees,
      initialValues.participants,
      currentUserEmployeePositionId,
      linkedParticipants,
      userPositions,
      t,
      i18n.language,
    ],
  );

  const form = useForm<AdditionalTaskFormValues>({
    defaultValues: initialValues,
  });

  const handleSubmit = async (values: AdditionalTaskFormValues) => {
    const payload = {
      planYearId: yearId!,
      name: { am: values.nameAm, en: values.nameEn },
      description: { am: values.descriptionAm, en: values.descriptionEn },
      weight: parseFloat(values.weight) || 0,
      timeSpan: values.timeSpan,
      participants: values.participants,
    };

    if (isEdit && taskId) {
      await updateMutation.mutateAsync({ id: taskId, ...payload });
    } else {
      await createMutation.mutateAsync(payload);
    }

    navigate(`/objective-management/${yearId}/additional-tasks`);
  };

  const fields: FormField<AdditionalTaskFormValues>[] = [
    {
      name: "nameAm",
      label: t("additionalTask.nameAmharic", "Name (Amharic)"),
      type: "text",
      required: true,
      icon: ClipboardList,
      section: t("additionalTask.basicInformation", "Basic Information"),
      colSpan: 6,
    },
    {
      name: "nameEn",
      label: t("additionalTask.nameEnglish", "Name (English)"),
      type: "text",
      required: true,
      icon: ClipboardList,
      section: t("additionalTask.basicInformation", "Basic Information"),
      colSpan: 6,
    },
    {
      name: "descriptionAm",
      label: t("additionalTask.descriptionAmharic", "Description (Amharic)"),
      type: "textarea",
      icon: FileText,
      section: t("additionalTask.basicInformation", "Basic Information"),
      colSpan: 6,
    },
    {
      name: "descriptionEn",
      label: t("additionalTask.descriptionEnglish", "Description (English)"),
      type: "textarea",
      icon: FileText,
      section: t("additionalTask.basicInformation", "Basic Information"),
      colSpan: 6,
    },
    {
      name: "weight",
      label: t("common.weight", "Weight"),
      type: "number",
      required: true,
      min: 0,
      max: 100,
      step: "any",
      icon: Weight,
      section: t("additionalTask.configuration", "Configuration"),
      colSpan: 6,
    },
    {
      name: "timeSpan",
      label: t("additionalTask.timeSpan", "Time Span"),
      type: "select",
      required: true,
      icon: ClipboardList,
      section: t("additionalTask.configuration", "Configuration"),
      colSpan: 6,
      options: TIME_SPAN_OPTIONS.map((value) => ({
        value,
        label: t(`additionalTask.${value}`, value),
      })),
    },
    {
      name: "participants",
      label: t("common.participants", "Participants"),
      type: "multiselect",
      required: true,
      icon: Users,
      section: t("additionalTask.participants", "Participants"),
      colSpan: 12,
      options: participantOptions,
    },
  ];

  return (
    <GenericForm
      form={form}
      fields={fields}
      onSubmit={handleSubmit}
      onCancel={() =>
        navigate(`/objective-management/${yearId}/additional-tasks`)
      }
      isSubmitting={createMutation.isPending || updateMutation.isPending}
      submitButtonText={
        isEdit ? t("common.update", "Update") : t("common.create", "Create")
      }
      cancelButtonText={t("common.cancel", "Cancel")}
    />
  );
}

export const AdditionalTaskForm = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, selectedPositionId } = useAuth();
  const { yearId, taskId } = useParams<{ yearId: string; taskId?: string }>();
  const isEdit = !!taskId;

  const userPositions = useMemo(
    () => user?.employee?.flatMap((employee) => employee.positions ?? []) ?? [],
    [user],
  );

  const { data: taskData, isLoading: isTaskLoading } = useAdditionalTask(
    taskId || "",
  );
  const { data: employees, isLoading: isEmployeesLoading } =
    useParticipantEmployees();

  const participantContext = useMemo(
    () => ({
      employees: employees?.items,
      userPositions,
    }),
    [employees, userPositions],
  );

  const taskDataWithRelations = useMemo(() => {
    if (!taskData) return undefined;

    let result: AdditionalTask = { ...taskData };

    const cachedLists = queryClient.getQueriesData<{ items?: AdditionalTask[] }>(
      {
        queryKey: ["additionalTasks"],
      },
    );

    for (const [, cached] of cachedLists) {
      const cachedTask = cached?.items?.find((task) => task.id === taskId);
      if (!cachedTask) continue;

      result = {
        ...result,
        participants: cachedTask.participants?.length
          ? cachedTask.participants
          : result.participants,
        timeSpan: cachedTask.timeSpan || result.timeSpan,
      };
    }

    return result;
  }, [taskData, queryClient, taskId]);

  const editFormValues = useMemo((): AdditionalTaskFormValues | null => {
    if (!isEdit || !taskDataWithRelations || !employees) return null;

    const timeSpan = TIME_SPAN_OPTIONS.includes(taskDataWithRelations.timeSpan)
      ? taskDataWithRelations.timeSpan
      : "yearly";

    return {
      nameAm: taskDataWithRelations.name?.am || "",
      nameEn: taskDataWithRelations.name?.en || "",
      descriptionAm: taskDataWithRelations.description?.am || "",
      descriptionEn: taskDataWithRelations.description?.en || "",
      weight: taskDataWithRelations.weight?.toString() || "",
      timeSpan,
      participants: resolveDetailTaskParticipantIds(
        taskDataWithRelations.participants,
        participantContext,
      ),
    };
  }, [isEdit, taskDataWithRelations, employees, participantContext]);

  const isEditDataLoading =
    isEdit && (isTaskLoading || isEmployeesLoading || !editFormValues);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            navigate(`/objective-management/${yearId}/additional-tasks`)
          }
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          {t("common.back", "Back")}
        </Button>
        <h1 className="text-2xl font-bold">
          {isEdit
            ? t("additionalTask.editTitle", "Edit Additional Task")
            : t("additionalTask.createTitle", "Create Additional Task")}
        </h1>
      </div>

      {isEditDataLoading ? (
        <div className="rounded-lg border bg-white p-8 text-center text-gray-500">
          {t("common.loading", "Loading...")}
        </div>
      ) : (
        <AdditionalTaskFormContent
          key={isEdit ? `edit-${taskId}` : "create"}
          initialValues={isEdit ? editFormValues! : EMPTY_FORM_VALUES}
          isEdit={isEdit}
          taskId={taskId}
          yearId={yearId}
          linkedParticipants={taskDataWithRelations?.participants}
          userPositions={userPositions}
        />
      )}
    </div>
  );
};
