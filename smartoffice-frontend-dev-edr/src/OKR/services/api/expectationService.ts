import objectiveInstance from "@/shared/services/objectiveInstance";

export interface Expectation {
  id?: string;
  detailTaskId: string;
  parentId?: string | null;
  timeframe: "yearly" | "quarterly" | "monthly" | "weekly";
  year: number;
  quarter?: number;
  month?: number;
  week?: number | null;
  day?: number | null;
  numberOfWeek?: number | null;
  startDate?: string;
  amharicStartDate?: string;
  endDate?: string;
  amharicEndDate?: string;
  expectedValue: number;
  remark?: string;
  currentValue?: number;
  createdAt?: string;
  updatedAt?: string;
  amharicCreatedAt?: string;
  amharicUpdatedAt?: string | null;
  createdById?: string;
  updatedById?: string | null;
  detailTask?: {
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
    weight: number;
    weightFromPlanYear: number;
    measuredBy: string;
    majorTask: {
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
      weightFromPlanYear: number;
      goal: {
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
      };
    };
  };
}

export interface ExpectationResponse {
  count: number;
  items: Expectation[];
}

export interface CreateExpectationPayload {
  detailTaskId: string;
  employeePositionId?: string;
  parentId?: string;
  timeframe: "yearly" | "quarterly" | "monthly" | "weekly";
  year: number;
  quarter?: number;
  month?: number;
  week?: number;
  expectedValue: number;
  remark?: string;
}

export interface UpdateExpectationPayload extends CreateExpectationPayload {
  id: string;
}

// Get expectations for a plan year
export const fetchExpectationsByPlanYear = async (
  planYearId: string,
): Promise<ExpectationResponse> => {
  const response = await objectiveInstance.get(
    `/expectations/list/${planYearId}?take=100`,
  );
  return response.data;
};

// Get expectations for a plan year with employee position ID
export const fetchExpectationsByPlanYearAndEmployee = async (
  planYearId: string,
  employeePositionId: string,
): Promise<ExpectationResponse> => {
  const response = await objectiveInstance.get(
    `/expectations/list/${planYearId}?employeePositionId=${employeePositionId}&take=100`,
  );
  return response.data;
};

// Get single expectation
export const fetchExpectationById = async (
  id: string,
): Promise<Expectation> => {
  const response = await objectiveInstance.get(`/expectations/${id}`);
  return response.data;
};

// Create expectation
export const createExpectation = async (
  payload: CreateExpectationPayload,
): Promise<Expectation> => {
  const response = await objectiveInstance.post("/expectations", payload);
  return response.data;
};

// Update expectation
export const updateExpectation = async (
  payload: UpdateExpectationPayload,
): Promise<Expectation> => {
  const { id, ...updateData } = payload;
  const response = await objectiveInstance.put(
    `/expectations/${id}`,
    updateData,
  );
  return response.data;
};

// Delete expectation
export const deleteExpectation = async (id: string): Promise<void> => {
  await objectiveInstance.delete(`/expectations/${id}`);
};
