import objectiveInstance from "@/shared/services/objectiveInstance";
import type { Employee } from "./employeeService";

export interface DetailTaskParticipant {
  id?: string;
  employeePositionId?: string;
  positionId?: string;
  employeePosition?: {
    id?: string;
    positionId?: string;
    position?: {
      id?: string;
    };
    employee?: {
      name?: {
        am: string;
        en: string;
      };
    };
  };
  employee?: {
    name?: {
      am: string;
      en: string;
    };
    position?: {
      id?: string;
    };
  };
  name?: {
    am: string;
    en: string;
  };
}

type UserPositionRef = {
  id: string;
  employeePositionId: string;
};

export type ResolveDetailTaskParticipantsContext = {
  employees?: Employee[];
  userPositions?: UserPositionRef[];
};

const extractParticipantId = (
  participant: DetailTaskParticipant | string,
): string => {
  if (typeof participant === "string") return participant;

  return (
    participant.employeePositionId ??
    participant.employeePosition?.id ??
    participant.positionId ??
    participant.employeePosition?.positionId ??
    participant.employeePosition?.position?.id ??
    participant.employee?.position?.id ??
    participant.id ??
    ""
  );
};

const getEmployeeDisplayName = (
  employee: Employee,
  language: string = "en",
): string => (language === "am" ? employee.name.am : employee.name.en);

const getEmployeePositionIds = (employee: Employee): string[] => {
  const ids = new Set<string>();

  for (const employeePosition of employee.employeePositions ?? []) {
    if (employeePosition.id) {
      ids.add(employeePosition.id);
    }
    if (employeePosition.position?.id) {
      ids.add(employeePosition.position.id);
    }
  }

  if (employee.position?.id) {
    ids.add(employee.position.id);
  }

  if (employee.id) {
    ids.add(employee.id);
  }

  return [...ids];
};

const findEmployeeByParticipantId = (
  participantId: string,
  employees?: Employee[],
): Employee | undefined => {
  if (!participantId || !employees?.length) return undefined;

  return employees.find((employee) =>
    getEmployeePositionIds(employee).includes(participantId),
  );
};

export const mapParticipantIdToEmployeePositionId = (
  participantId: string,
  context?: ResolveDetailTaskParticipantsContext,
): string => {
  if (!participantId) return participantId;

  for (const position of context?.userPositions ?? []) {
    if (
      participantId === position.employeePositionId ||
      participantId === position.id
    ) {
      return position.employeePositionId;
    }
  }

  const matchedEmployee = findEmployeeByParticipantId(
    participantId,
    context?.employees,
  );
  if (matchedEmployee?.employeePositions?.[0]?.id) {
    return matchedEmployee.employeePositions[0].id;
  }

  return participantId;
};

export const resolveDetailTaskParticipantIds = (
  participants?: Array<DetailTaskParticipant | string> | null,
  context?: ResolveDetailTaskParticipantsContext,
): string[] => {
  if (!participants?.length) return [];

  return [
    ...new Set(
      participants
        .map((participant) => extractParticipantId(participant))
        .filter((id): id is string => Boolean(id))
        .map((id) => mapParticipantIdToEmployeePositionId(id, context)),
    ),
  ];
};

const extractDetailTaskParticipants = (
  raw: Record<string, unknown>,
): Array<DetailTaskParticipant | string> => {
  const candidates = [raw.participants, raw.detailTaskParticipants];

  for (const candidate of candidates) {
    if (Array.isArray(candidate) && candidate.length > 0) {
      return candidate as Array<DetailTaskParticipant | string>;
    }
  }

  return [];
};

const normalizeDetailTask = (raw: Record<string, unknown>): DetailTask => {
  const participants = extractDetailTaskParticipants(raw);
  const majorTask = raw.majorTask as DetailTask["majorTask"] | undefined;
  const majorTaskId =
    (raw.majorTaskId as string | undefined) || majorTask?.id || "";

  return {
    ...(raw as unknown as DetailTask),
    majorTaskId,
    majorTask,
    participants,
  };
};

export const getDetailTaskParticipantLabel = (
  participant: DetailTaskParticipant,
  language: string = "en",
): string => {
  if (participant.name) {
    return language === "am" ? participant.name.am : participant.name.en;
  }

  const employeeName =
    participant.employee?.name ?? participant.employeePosition?.employee?.name;
  if (employeeName) {
    return language === "am" ? employeeName.am : employeeName.en;
  }

  return participant.employeePositionId ?? participant.id ?? "";
};

export const resolveDetailTaskParticipantLabel = (
  participantId: string,
  context?: ResolveDetailTaskParticipantsContext,
  participants?: Array<DetailTaskParticipant | string> | null,
  language: string = "en",
): string => {
  if (!participantId) return "";

  const mappedId = mapParticipantIdToEmployeePositionId(participantId, context);
  const matchedEmployee = findEmployeeByParticipantId(participantId, context?.employees)
    ?? findEmployeeByParticipantId(mappedId, context?.employees);

  if (matchedEmployee) {
    return getEmployeeDisplayName(matchedEmployee, language);
  }

  for (const participant of participants ?? []) {
    if (typeof participant === "string") continue;

    const extractedId = extractParticipantId(participant);
    const extractedMappedId = mapParticipantIdToEmployeePositionId(
      extractedId,
      context,
    );

    if (
      extractedId === participantId ||
      extractedId === mappedId ||
      extractedMappedId === mappedId ||
      participant.employeePositionId === participantId ||
      participant.employeePositionId === mappedId
    ) {
      const label = getDetailTaskParticipantLabel(participant, language);
      if (label && label !== participantId && label !== mappedId) {
        return label;
      }
    }
  }

  return "";
};

export type ParticipantSelectOption = {
  value: string;
  label: string;
};

type BuildParticipantSelectOptionsParams = {
  employees?: Employee[];
  currentUserEmployeePositionId?: string | null;
  selectedParticipantIds?: string[];
  rawParticipants?: Array<DetailTaskParticipant | string> | null;
  selfLabel: string;
  language?: string;
  unknownParticipantLabel?: string;
  userPositions?: UserPositionRef[];
};

export const buildParticipantSelectOptions = ({
  employees,
  currentUserEmployeePositionId,
  selectedParticipantIds = [],
  rawParticipants,
  selfLabel,
  language = "en",
  unknownParticipantLabel = "Unknown participant",
  userPositions,
}: BuildParticipantSelectOptionsParams): ParticipantSelectOption[] => {
  const optionMap = new Map<string, string>();
  const context: ResolveDetailTaskParticipantsContext = {
    employees,
    userPositions,
  };

  const addOption = (value: string, label: string) => {
    if (!value || !label) return;
    if (!optionMap.has(value)) {
      optionMap.set(value, label);
    }
  };

  if (currentUserEmployeePositionId) {
    addOption(currentUserEmployeePositionId, selfLabel);
  }

  for (const employee of employees ?? []) {
    if (!employee.employeePositions?.length) continue;

    const label = getEmployeeDisplayName(employee, language);
    const canonicalId = employee.employeePositions[0].id;
    addOption(canonicalId, label);
  }

  for (const participant of rawParticipants ?? []) {
    if (typeof participant === "string") continue;

    const extractedId = extractParticipantId(participant);
    const mappedId = mapParticipantIdToEmployeePositionId(extractedId, context);
    const label = getDetailTaskParticipantLabel(participant, language);

    if (mappedId && label && label !== mappedId) {
      addOption(mappedId, label);
    }
  }

  for (const participantId of selectedParticipantIds) {
    const mappedId = mapParticipantIdToEmployeePositionId(participantId, context);

    if (optionMap.has(mappedId)) {
      continue;
    }

    const label =
      resolveDetailTaskParticipantLabel(
        participantId,
        context,
        rawParticipants,
        language,
      ) || unknownParticipantLabel;

    addOption(mappedId, label);
  }

  return Array.from(optionMap, ([value, label]) => ({ value, label }));
};

export interface DetailTask {
  id: string;
  name: {
    am: string;
    en: string;
  };
  description: {
    am: string;
    en: string;
  };
  majorTaskId: string;
  majorTask?: {
    id: string;
    name: {
      am: string;
      en: string;
    };
    description: {
      am: string;
      en: string;
    };
    goalId: string;
    weight: number;
    currentWeight?: number;
    weightFromPlanYear: number;
    currentWeightFromPlanYear?: number;
    goal?: {
      id: string;
      name: {
        am: string;
        en: string;
      };
      description: {
        am: string;
        en: string;
      };
      planYearId: string;
      positionId: string;
      weight: number;
      currentWeight?: number;
    };
  };
  weight: number;
  currentWeight?: number;
  weightFromPlanYear?: number;
  currentWeightFromPlanYear?: number;
  measuredBy: string;
  participants?: Array<DetailTaskParticipant | string>;
  detailTaskParticipants?: Array<DetailTaskParticipant | string>;
  okrReportDetails?: OkrReportDetail[];
  createdAt: string;
  updatedAt: string;
  amharicCreatedAt?: string;
  amharicUpdatedAt?: string;
  createdById?: string;
  updatedById?: string;
}

export interface OkrReportDetail {
  id: string;
  detailTaskId: string;
  remarks: string;
  reportId: string;
  report: {
    id: string;
    employeePositionId: string;
    timeframe: string;
    planYearId: string;
    year: number;
    month: number;
    week?: number;
    startDate: string;
    amharicStartDate: string;
    endDate: string;
    amharicEndDate: string;
    createdAt: string;
    updatedAt: string;
    amharicCreatedAt?: string;
    amharicUpdatedAt?: string;
    createdById?: string;
    updatedById?: string;
  };
  createdAt: string;
  updatedAt: string;
  amharicCreatedAt?: string;
  amharicUpdatedAt?: string;
  createdById?: string;
  updatedById?: string;
}

export interface DetailTaskResponse {
  count: number;
  items: DetailTask[];
  // Legacy format support
  data?: DetailTask[];
  total?: number;
  page?: number;
  limit?: number;
}

export interface DetailTaskParticipantLinkDto {
  id?: string;
  detailTaskId: string;
  employeePositionId: string;
}

export interface CreateDetailTaskPayload {
  majorTaskId: string;
  name: {
    am: string;
    en: string;
  };
  description: {
    am: string;
    en: string;
  };
  weight: number;
  measuredBy: string;
  participants: string[];
  employeePositionId?: string | null;
}

export interface UpdateDetailTaskPayload extends Partial<CreateDetailTaskPayload> {
  id: string;
}

export interface DetailTaskListParams {
  participantId?: string;
  skip?: number;
  take?: number;
}

export const fetchDetailTasksForTeamLeader = async (
  planYearId: string,
  positionId: string,
): Promise<DetailTaskResponse> => {
  const response = await objectiveInstance.get(
    `/detail-tasks/mine/${planYearId}`,
    { params: { participantId: positionId } },
  );
  const data = response.data as DetailTaskResponse;
  return {
    ...data,
    items: (data.items ?? data.data ?? []).map((item) =>
      normalizeDetailTask(item as unknown as Record<string, unknown>),
    ),
  };
};

export const fetchDetailTasksByMajorTask = async (
  majorTaskId: string,
  params?: DetailTaskListParams,
): Promise<DetailTaskResponse> => {
  const response = await objectiveInstance.get(
    `/detail-tasks/list/${majorTaskId}`,
    { params },
  );
  const data = response.data as DetailTaskResponse;
  return {
    ...data,
    items: (data.items ?? data.data ?? []).map((item) =>
      normalizeDetailTask(item as unknown as Record<string, unknown>),
    ),
  };
};

export const fetchDetailTasksByPlanYear = async (
  planYearId: string,
  params?: DetailTaskListParams,
): Promise<DetailTaskResponse> => {
  const response = await objectiveInstance.get(
    `/detail-tasks/list/${planYearId}`,
    { params },
  );
  const data = response.data as DetailTaskResponse;
  return {
    ...data,
    items: (data.items ?? data.data ?? []).map((item) =>
      normalizeDetailTask(item as unknown as Record<string, unknown>),
    ),
  };
};

export const fetchDetailTaskById = async (
  taskId: string,
): Promise<DetailTask> => {
  const response = await objectiveInstance.get(`/detail-tasks/${taskId}`);
  return normalizeDetailTask(response.data as Record<string, unknown>);
};

export const createDetailTask = async (
  payload: CreateDetailTaskPayload,
): Promise<DetailTask> => {
  const response = await objectiveInstance.post("/detail-tasks", payload);
  return normalizeDetailTask(response.data as Record<string, unknown>);
};

export const updateDetailTask = async (
  payload: UpdateDetailTaskPayload,
): Promise<DetailTask> => {
  const { id, ...updateData } = payload;
  const response = await objectiveInstance.put(
    `/detail-tasks/${id}`,
    updateData,
  );
  return normalizeDetailTask(response.data as Record<string, unknown>);
};

export const deleteDetailTask = async (taskId: string): Promise<void> => {
  await objectiveInstance.delete(`/detail-tasks/${taskId}`);
};

export const getDetailTaskParticipantList = async (
  detailTaskId: string,
  params?: { skip?: number; take?: number },
) => {
  const response = await objectiveInstance.get(
    `/detail-task-participants/list/${detailTaskId}`,
    { params },
  );
  return response.data;
};

export const createDetailTaskParticipant = async (
  payload: DetailTaskParticipantLinkDto,
) => {
  const response = await objectiveInstance.post(
    `/detail-task-participants`,
    payload,
  );
  return response.data;
};

export const deleteDetailTaskParticipant = async (id: string) => {
  await objectiveInstance.delete(`/detail-task-participants/${id}`);
};

/** Link any participants the create/update API did not persist. */
export const syncDetailTaskParticipants = async (
  detailTaskId: string,
  selectedIds: string[],
  existingRaw?: Array<DetailTaskParticipant | string> | null,
  context?: ResolveDetailTaskParticipantsContext,
): Promise<void> => {
  const existingIds = new Set(
    resolveDetailTaskParticipantIds(existingRaw, context),
  );

  const normalizedSelected = [
    ...new Set(
      selectedIds
        .filter((id) => id?.trim())
        .map((id) => mapParticipantIdToEmployeePositionId(id, context)),
    ),
  ];

  const missing = normalizedSelected.filter((id) => !existingIds.has(id));
  if (missing.length === 0) return;

  await Promise.all(
    missing.map((employeePositionId) =>
      createDetailTaskParticipant({ detailTaskId, employeePositionId }),
    ),
  );
};
