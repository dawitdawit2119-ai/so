import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useParams, useNavigate } from "react-router-dom";
import { useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  ClipboardList,
  Target,
  Weight,
  FileText,
  ArrowLeft,
  Users,
} from "lucide-react";

import { GenericForm } from "@/performance-management/utils/generic-form";
import { FormField } from "@/performance-management/utils/shared-field-types";
import { Button } from "@/shared/common/ui/button";
import {
  useDetailTask,
  useCreateDetailTask,
  useUpdateDetailTask,
} from "../../hooks/useDetailTasks";
import {
  resolveDetailTaskParticipantIds,
  buildParticipantSelectOptions,
  syncDetailTaskParticipants,
  type DetailTask,
  type DetailTaskParticipant,
} from "../../services/api/detailTaskService";
import {
  useInfiniteMajorTasksByPlanYear,
  useMajorTask,
} from "../../hooks/useMajorTasks";
import { useParticipantEmployees } from "../../hooks/useEmployees";
import { useAuth } from "@/shared/context/AuthContext";

const getLocalizedName = (
  name: { am: string; en: string },
  language: string = "en",
) => (language === "am" ? name.am : name.en);

export interface DetailTaskFormValues {
  nameAm: string;
  nameEn: string;
  descriptionAm: string;
  descriptionEn: string;
  majorTaskId: string;
  weight: string;
  measuredBy: string;
  participants: string[];
}

const EMPTY_FORM_VALUES: DetailTaskFormValues = {
  nameAm: "",
  nameEn: "",
  descriptionAm: "",
  descriptionEn: "",
  majorTaskId: "",
  weight: "",
  measuredBy: "number",
  participants: [],
};

interface DetailTaskFormProps {
  onSuccess?: () => void;
  initialData?: Partial<DetailTaskFormValues>;
  isEdit?: boolean;
}

interface DetailTaskFormContentProps {
  initialValues: DetailTaskFormValues;
  isEdit: boolean;
  taskId?: string;
  yearId?: string;
  onSuccess?: () => void;
  linkedMajorTask?: DetailTask["majorTask"];
  linkedParticipants?: Array<DetailTaskParticipant | string>;
  userPositions?: Array<{ id: string; employeePositionId: string }>;
  preMajorTaskId?: string;
}

function DetailTaskFormContent({
  initialValues,
  isEdit,
  taskId,
  yearId,
  onSuccess,
  linkedMajorTask,
  linkedParticipants,
  userPositions,
  preMajorTaskId,
}: DetailTaskFormContentProps) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, selectedPositionId } = useAuth();

  const TAKE = 10;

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

  const {
    data: majorTasksData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteMajorTasksByPlanYear(yearId || "", TAKE);
  const { data: employees } = useParticipantEmployees();
  const { data: fetchedMajorTask } = useMajorTask(initialValues.majorTaskId);

  const createTaskMutation = useCreateDetailTask();
  const updateTaskMutation = useUpdateDetailTask();

  const allMajorTasks = useMemo(() => {
    if (!majorTasksData?.pages) return [];
    return majorTasksData.pages.flatMap((page) => page.items ?? []);
  }, [majorTasksData]);

  const majorTaskOptions = useMemo(() => {
    const optionMap = new Map<
      string,
      { value: string; label: string; description?: string }
    >();

    const addMajorTaskOption = (
      id: string,
      name?: { am: string; en: string },
      description?: { am: string; en: string },
    ) => {
      if (!id || optionMap.has(id)) return;
      optionMap.set(id, {
        value: id,
        label: getLocalizedName(name ?? { am: id, en: id }, "en"),
        description: description
          ? getLocalizedName(description, "en")
          : undefined,
      });
    };

    allMajorTasks.forEach((task) => {
      if (!task.id) return;
      addMajorTaskOption(task.id, task.name, task.description);
    });

    if (linkedMajorTask?.id) {
      addMajorTaskOption(
        linkedMajorTask.id,
        linkedMajorTask.name,
        linkedMajorTask.description,
      );
    }

    if (fetchedMajorTask?.id) {
      addMajorTaskOption(
        fetchedMajorTask.id,
        fetchedMajorTask.name,
        fetchedMajorTask.description,
      );
    }

    if (initialValues.majorTaskId) {
      addMajorTaskOption(initialValues.majorTaskId);
    }

    return Array.from(optionMap.values());
  }, [
    allMajorTasks,
    linkedMajorTask,
    fetchedMajorTask,
    initialValues.majorTaskId,
  ]);

  const handleMajorTaskScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.currentTarget;
    const reachedBottom =
      target.scrollTop + target.clientHeight >= target.scrollHeight - 10;

    if (reachedBottom && hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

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

  const hasParticipantOptions = participantOptions.length > 0;

  const participantContext = useMemo(
    () => ({
      employees: employees?.items,
      userPositions,
    }),
    [employees, userPositions],
  );

  const form = useForm<DetailTaskFormValues>({
    defaultValues: initialValues,
  });

  const handleSubmit = async (values: DetailTaskFormValues) => {
    const participantsArray = Array.isArray(values.participants)
      ? values.participants.filter((participant) => participant?.trim() !== "")
      : [];

    if (participantsArray.length === 0) {
      toast.error(
        t(
          "detailTask.participantRequired",
          "Select at least one participant",
        ),
      );
      return;
    }

    try {
      const submitData = {
        majorTaskId: values.majorTaskId,
        name: {
          am: values.nameAm,
          en: values.nameEn,
        },
        description: {
          am: values.descriptionAm,
          en: values.descriptionEn,
        },
        weight: parseFloat(values.weight),
        measuredBy: values.measuredBy,
        participants: participantsArray,
        employeePositionId: currentUserEmployeePositionId,
      };

      if (isEdit && taskId) {
        const updated = await updateTaskMutation.mutateAsync({
          id: taskId,
          ...submitData,
        });
        await syncDetailTaskParticipants(
          taskId,
          participantsArray,
          updated.participants ?? linkedParticipants,
          participantContext,
        );
      } else {
        const created = await createTaskMutation.mutateAsync(submitData);
        if (created?.id) {
          await syncDetailTaskParticipants(
            created.id,
            participantsArray,
            created.participants ?? created.detailTaskParticipants,
            participantContext,
          );
        }
      }

      queryClient.invalidateQueries({ queryKey: ["detailTasks"] });
      queryClient.invalidateQueries({ queryKey: ["detailTask"] });
      queryClient.invalidateQueries({ queryKey: ["expectations"] });

      onSuccess?.();
      navigate(`/objective-management/${yearId}/detail-task`);
    } catch (error) {
      console.error("Error submitting detail task:", error);
    }
  };

  const handleCancel = () => {
    navigate(`/objective-management/${yearId}/detail-task`);
  };

  const detailTaskFields: FormField<DetailTaskFormValues>[] = [
    {
      name: "nameAm",
      label: t("detailTask.nameAmharic", "Task Name (Amharic)"),
      type: "text",
      placeholder: t(
        "detailTask.enterTaskNameAmharic",
        "Enter task name in Amharic",
      ),
      required: true,
      icon: ClipboardList,
      section: t("detailTask.basicInformation", "Basic Information"),
      colSpan: 6,
    },
    {
      name: "nameEn",
      label: t("detailTask.nameEnglish", "Task Name (English)"),
      type: "text",
      placeholder: t(
        "detailTask.enterTaskNameEnglish",
        "Enter task name in English",
      ),
      required: true,
      icon: ClipboardList,
      section: t("detailTask.basicInformation", "Basic Information"),
      colSpan: 6,
    },
    {
      name: "descriptionAm",
      label: t("detailTask.descriptionAmharic", "Description (Amharic)"),
      type: "textarea",
      placeholder: t(
        "detailTask.enterDescriptionAmharic",
        "Enter task description in Amharic",
      ),
      required: false,
      icon: FileText,
      section: t("detailTask.basicInformation", "Basic Information"),
      colSpan: 6,
    },
    {
      name: "descriptionEn",
      label: t("detailTask.descriptionEnglish", "Description (English)"),
      type: "textarea",
      placeholder: t(
        "detailTask.enterDescriptionEnglish",
        "Enter task description in English",
      ),
      required: false,
      icon: FileText,
      section: t("detailTask.basicInformation", "Basic Information"),
      colSpan: 6,
    },
    {
      name: "majorTaskId",
      label: t("detailTask.majorTask", "Major Task"),
      type: "select",
      placeholder: t("detailTask.selectMajorTask", "Select major task"),
      required: true,
      icon: Target,
      section: t("detailTask.taskConfiguration", "Task Configuration"),
      colSpan: 12,
      options: majorTaskOptions,
      onScroll: handleMajorTaskScroll,
      disabled: !!preMajorTaskId,
    },
    {
      name: "weight",
      label: t("detailTask.weight", "Weight (%)"),
      type: "number",
      placeholder: t("detailTask.enterWeight", "Enter weight"),
      required: true,
      min: 0,
      max: 100,
      step: "any",
      icon: Weight,
      section: t("detailTask.taskConfiguration", "Task Configuration"),
      colSpan: 6,
    },
    {
      name: "measuredBy",
      label: t("detailTask.measuredBy", "Measured By"),
      type: "select",
      placeholder: t("detailTask.selectMeasuredBy", "Select measurement type"),
      required: true,
      icon: Target,
      section: t("detailTask.taskConfiguration", "Task Configuration"),
      colSpan: 6,
      options: [
        { value: "number", label: t("okrReport.Number") },
        { value: "days", label: t("okrReport.Daily") },
      ],
    },
    {
      name: "participants",
      label: t("detailTask.participants", "Participants"),
      type: "multiselect",
      placeholder: hasParticipantOptions
        ? t(
            "detailTask.selectParticipants",
            "Select one or more participants",
          )
        : t(
            "detailTask.noEmployeesWithPositions",
            "No employees with positions available",
          ),
      required: true,
      icon: Users,
      section: t("detailTask.assignment", "Assignment"),
      colSpan: 12,
      disabled: !hasParticipantOptions,
      options: participantOptions,
      description: t(
        "detailTask.selectMultipleParticipantsHint",
        "Assign multiple team members. Each participant will see this task and can have their own expectations.",
      ),
    },
  ];

  const isSubmitting =
    createTaskMutation.isPending || updateTaskMutation.isPending;

  return (
    <GenericForm
      form={form}
      fields={detailTaskFields}
      onSubmit={handleSubmit}
      onCancel={handleCancel}
      isSubmitting={isSubmitting}
      submitButtonText={
        isEdit
          ? t("detailTask.updateTask", "Update Task")
          : t("detailTask.createTask", "Create Task")
      }
      cancelButtonText={t("common.cancel", "Cancel")}
      successMessage={
        isEdit
          ? t("detailTask.taskUpdatedSuccess", "Task updated successfully!")
          : t("detailTask.taskCreatedSuccess", "Task created successfully!")
      }
      errorMessage={
        isEdit
          ? t("detailTask.updateError", "Failed to update task")
          : t("detailTask.createError", "Failed to create task")
      }
      showProgress={true}
      title={
        isEdit
          ? t("detailTask.editTask", "Edit Detail Task")
          : t("detailTask.createTask", "Create Detail Task")
      }
      description={t(
        "detailTask.formDescription",
        "Fill in the details below to create or update a detail task.",
      )}
    />
  );
}

export const DetailTaskForm = ({
  onSuccess,
  isEdit: isEditProp,
}: DetailTaskFormProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, selectedPositionId } = useAuth();
  const { yearId, taskId, majorTaskId: urlMajorTaskId } = useParams<{
    yearId: string;
    taskId?: string;
    majorTaskId?: string;
  }>();

  const isEdit = isEditProp ?? !!taskId;

  const userPositions = useMemo(
    () => user?.employee?.flatMap((employee) => employee.positions ?? []) ?? [],
    [user],
  );
  const { data: taskData, isLoading: isTaskLoading } = useDetailTask(
    taskId || "",
  );
  const { data: employees, isLoading: isEmployeesLoading } =
    useParticipantEmployees();
  console.log(
    "🚀 ~ file: DetailTaskForm.tsx:334 ~ DetailTaskForm ~ employees:",
    employees,
  );
  const participantContext = useMemo(
    () => ({
      employees: employees?.items,
      userPositions,
    }),
    [employees, userPositions],
  );
  console.log(
    "🚀 ~ file: DetailTaskForm.tsx:340 ~ DetailTaskForm ~ participantContext:",
    participantContext,
  );

  const taskDataWithRelations = useMemo(() => {
    if (!taskData) return undefined;

    let result: DetailTask = { ...taskData };

    const cachedLists = queryClient.getQueriesData<{ items?: DetailTask[] }>({
      queryKey: ["detailTasks"],
    });

    for (const [, cached] of cachedLists) {
      const cachedTask = cached?.items?.find((task) => task.id === taskId);
      if (!cachedTask) continue;

      if (!result.participants?.length && cachedTask.participants?.length) {
        result = { ...result, participants: cachedTask.participants };
      }

      const cachedMajorTaskId =
        cachedTask.majorTask?.id || cachedTask.majorTaskId;
      const resultMajorTaskId = result.majorTask?.id || result.majorTaskId;

      if (!resultMajorTaskId && cachedMajorTaskId) {
        result = {
          ...result,
          majorTaskId: cachedMajorTaskId,
          majorTask: cachedTask.majorTask ?? result.majorTask,
        };
      } else if (
        resultMajorTaskId &&
        cachedTask.majorTask?.id === resultMajorTaskId &&
        !result.majorTask
      ) {
        result = { ...result, majorTask: cachedTask.majorTask };
      }
    }

    const majorTaskId = result.majorTask?.id || result.majorTaskId || "";

    return {
      ...result,
      majorTaskId,
    };
  }, [taskData, queryClient, taskId]);

  const editFormValues = useMemo((): DetailTaskFormValues | null => {
    if (!isEdit || !taskDataWithRelations || !employees) return null;

    const majorTaskId =
      taskDataWithRelations.majorTask?.id ||
      taskDataWithRelations.majorTaskId ||
      "";

    return {
      nameAm: taskDataWithRelations.name?.am || "",
      nameEn: taskDataWithRelations.name?.en || "",
      descriptionAm: taskDataWithRelations.description?.am || "",
      descriptionEn: taskDataWithRelations.description?.en || "",
      majorTaskId,
      weight: taskDataWithRelations.weight?.toString() || "",
      measuredBy: taskDataWithRelations.measuredBy || "number",
      participants: resolveDetailTaskParticipantIds(
        taskDataWithRelations.participants,
        participantContext,
      ),
    };
  }, [isEdit, taskDataWithRelations, employees, participantContext]);

  const isEditDataLoading =
    isEdit && (isTaskLoading || isEmployeesLoading || !editFormValues);

  // Pre-fill majorTaskId if provided via URL params
  const initialFormValues = useMemo(() => {
    if (isEdit && editFormValues) {
      return editFormValues;
    }
    if (urlMajorTaskId) {
      return { ...EMPTY_FORM_VALUES, majorTaskId: urlMajorTaskId };
    }
    return EMPTY_FORM_VALUES;
  }, [isEdit, editFormValues, urlMajorTaskId]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4 sm:p-6">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                navigate(`/objective-management/${yearId}/detail-task`)
              }
              className="border-gray-300 text-gray-700 hover:bg-gray-50">
              <ArrowLeft className="h-4 w-4 mr-2" />
              {t("common.back", "Back")}
            </Button>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                {isEdit
                  ? t("detailTask.editTask", "Edit Detail Task")
                  : t("detailTask.createTask", "Create Detail Task")}
              </h1>
              <p className="text-gray-600 mt-1">
                {t("detailTask.planYear", "Plan Year")}: {yearId}
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}>
          {isEditDataLoading ? (
            <div className="rounded-lg border bg-white p-8 text-center text-gray-500">
              {t("common.loading", "Loading...")}
            </div>
          ) : (
            <DetailTaskFormContent
              key={isEdit ? `edit-${taskId}` : "create"}
              initialValues={initialFormValues}
              isEdit={isEdit}
              taskId={taskId}
              yearId={yearId}
              onSuccess={onSuccess}
              linkedMajorTask={taskDataWithRelations?.majorTask}
              linkedParticipants={taskDataWithRelations?.participants}
              userPositions={userPositions}
              preMajorTaskId={urlMajorTaskId}
            />
          )}
        </motion.div>
      </div>
    </div>
  );
};
