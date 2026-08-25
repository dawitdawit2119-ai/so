import objectiveInstance from "@/shared/services/objectiveInstance";

export interface EmployeeExpectation {
  id?: string;
  detailTaskId: string;
  parentId?: string;
  timeframe: "weekly" | "monthly";

  year: number;
  month: number;
  week?: number;
  expectedValue: number;
  remark?: string;
  overachievementRemark?: string;
  createdAt?: string;
  updatedAt?: string;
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
    currentWeight: number;
    weightFromPlanYear: number;
    currentWeightFromPlanYear: number;
    measuredBy: string;
  };
  performanceByTimeframe?: {
    weekly: number;
    monthly: number;
    quarterly: number;
    yearly: number;
  };
  overAchievedValues?: {
    weekly: number;
    monthly: number;
    quarterly: number;
    yearly: number;
  };
}

export interface EmployeeExpectationResponse {
  count: number;
  items: EmployeeExpectation[];
}

export interface CreateEmployeeExpectationPayload {
  detailTaskId: string;
  parentId: string;
  timeframe: "weekly" | "monthly";
  year: number;
  month: number;
  week?: number;
  expectedValue: number;
  remark: string;
}

export interface UpdateEmployeeExpectationPayload extends CreateEmployeeExpectationPayload {
  id: string;
}

// Get employee expectations for a plan year with employee position filter
export const fetchEmployeeExpectationsByPlanYear = async (
  planYearId: string,
  employeePositionId?: string,
): Promise<EmployeeExpectationResponse> => {
  const url = employeePositionId
    ? `/expectations/list/${planYearId}?employeePositionId=${employeePositionId}&take=100`
    : `/expectations/list/${planYearId}?take=100`;

  const response = await objectiveInstance.get(url);
  return response.data;
};

// Get single employee expectation
export const fetchEmployeeExpectationById = async (
  id: string,
): Promise<EmployeeExpectation> => {
  const response = await objectiveInstance.get(`/expectations/${id}`);
  return response.data;
};

// Create employee expectation
export const createEmployeeExpectation = async (
  payload: CreateEmployeeExpectationPayload,
): Promise<EmployeeExpectation> => {
  const response = await objectiveInstance.post("/expectations", payload);
  return response.data;
};

// Update employee expectation
export const updateEmployeeExpectation = async (
  payload: UpdateEmployeeExpectationPayload,
): Promise<EmployeeExpectation> => {
  const { id, ...updateData } = payload;
  const response = await objectiveInstance.put(
    `/expectations/${id}`,
    updateData,
  );
  return response.data;
};

// Delete employee expectation
export const deleteEmployeeExpectation = async (id: string): Promise<void> => {
  await objectiveInstance.delete(`/expectations/${id}`);
};
