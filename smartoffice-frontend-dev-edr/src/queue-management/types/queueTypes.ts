export interface CreateQueueDto {
  positionInQueue: number;
  date: string;
  serviceId: string;
  customerName: {
    am: string;
    en: string;
  };
  customerPhone: string;
  unitId: string;
}

export interface Queue {
  id: string;
  queueNumber: string;
  positionInQueue: number;
  date: string;
  serviceId: string;
  queueGroup?: {
    customerName: {
      am: string;
      en: string;
    };
  };
  service?: {
    name: {
      am: string;
      en: string;
    };
  };
  serviceCategoryName?: {
    am: string;
    en: string;
  };
  customerName: {
    am: string;
    en: string;
  };
  customerPhone: string;
  unitId: string;
  unitName?: {
    am: string;
    en: string;
  };
  caseWorkerId?: string;
  caseWorkerName?: {
    am: string;
    en: string;
  };
  executionId?: string;
  status?: QueueStatus | string;
  createdAt: string;
  updatedAt?: string;
  assignedAt?: string;
  startedAt?: string;
  completedAt?: string;
}

export enum QueueStatus {
  WAITING = "Waiting",
  ASSIGNED = "Assigned",
  IN_SERVICE = "In Service",
  COMPLETED = "Completed",
  CANCELLED = "Cancelled",
}

export interface QueueFilters {
  status?: QueueStatus;
  serviceCategoryId?: string;
  unitId?: string;
  caseWorkerId?: string;
  customerPhone?: string;
  workingDayId?: string;
  take?: number;
  skip?: number;
}

export interface UpdateQueueDto {
  id: string;
  caseWorkerId?: string;
  status?: QueueStatus;
  executionId?: string;
}
