export interface Execution {
  id: string;
  queueId: string;
  queueNumber?: string;
  caseWorkerId: string;
  caseWorkerName?: {
    am: string;
    en: string;
  };
  customerName?: {
    am: string;
    en: string;
  };
  customerPhone?: string;
  serviceCategoryId: string;
  serviceCategoryName?: {
    am: string;
    en: string;
  };
  serviceId?: string;
  employeePositionId?: string;
  employeePlanId?: string;
  parentExecutionId?: string | null;
  status: ExecutionStatus | string;
  startedAt?: string;
  stoppedAt?: string;
  endedAt?: string;
  calledAt?: string;
  expectedQuantity?: number;
  planType?: string;
  createdAt: string;
  updatedAt?: string;
  amharicCreatedAt?: string;
  amharicUpdatedAt?: string | null;
  amharicStartDate?: string;
  amharicEndDate?: string | null;
  amharicCalledAt?: string;
  amharicStartedAt?: string;
  amharicStoppedAt?: string | null;
  amharicEndedAt?: string | null;
  startDate?: string;
  endDate?: string | null;
  queue?: {
    id: string;
    positionInQueue: number;
    date: string;
    status: string;
    unitId: string;
    serviceId: string;
    queueGroupId: string;
    queueGroup?: {
      id: string;
      date: string;
      unitId: string;
      customerName: {
        am: string;
        en: string;
      };
      customerPhone: string;
    };
  };
  service?: {
    id: string;
    slug: string;
    prefix: string;
    name: {
      am: string;
      en: string;
    };
    description: {
      am: string;
      en: string;
    };
    estimatedTime: number;
    estimatedTimeUnit: string;
    organizationId: string;
    serviceCategoryId: string;
    parentServiceId: string;
  };
}

export enum ExecutionStatus {
  STARTED = "Started",
  STOPPED = "Stopped",
  ENDED = "Ended",
  CANCELLED = "Cancelled",
}

export interface StartExecutionDto {
  queueId?: string;
  serviceCategoryId?: string;
  customerName?: {
    am: string;
    en: string;
  };
  customerPhone?: string;
}

export interface StopExecutionDto {
  id: string;
}

export interface EndExecutionDto {
  id: string;
}

export interface ExecutionFilters {
  status?: ExecutionStatus;
  caseWorkerId?: string;
  serviceCategoryId?: string;
  customerPhone?: string;
  take?: number;
  skip?: number;
}
