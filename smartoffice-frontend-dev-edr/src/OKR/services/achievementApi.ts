import objectiveInstance from "@/shared/services/objectiveInstance";


export interface CreateAchievementDto {
  value: number;
  expectationId: string;
  remark: string;
  overachievementRemark?: string;
  additionalTaskId?: string;
}

export interface UpdateAchievementDto {
  value: number;
  expectationId: string;
  remark: string;
  overachievementRemark?: string;
  additionalTaskId?: string;
}

export interface AchievementDto extends CreateAchievementDto {
  id: string;
  overachievementRemark?: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  updatedBy?: string;
  expectation?: {
    id: string;
    name: {
      en: string;
      am: string;
    };
    description?: {
      en: string;
      am: string;
    };
    targetValue?: number;
    currentValue?: number;
  };
  totalValue?: number;
}

export interface AchievementResponse {
  items: AchievementDto[];
  total: number;
  page: number;
  take: number;
}

export interface AchievementFilterParams {
  page?: number;
  take?: number;
  search?: string;
  expectationId?: string;
  minValue?: number;
  maxValue?: number;
  startDate?: string;
  endDate?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export const achievementApi = {
  // Get all achievements with filtering
  getAll: async (yearId:string,params?: AchievementFilterParams): Promise<AchievementResponse> => {
    const response = await objectiveInstance.get(`/achievements/list/${yearId}`, { params });
    return response.data;
  },

  // Get achievement by ID
  getById: async (id: string): Promise<AchievementDto> => {
    const response = await objectiveInstance.get(`/achievements/${id}`);
    return response.data;
  },

  // Create new achievement
  create: async (data: CreateAchievementDto): Promise<AchievementDto> => {
    const response = await objectiveInstance.post("/achievements", data);
    return response.data;
  },

  // Update achievement
  update: async (id: string, data: UpdateAchievementDto): Promise<AchievementDto> => {
    const response = await objectiveInstance.put(`/achievements/${id}`, data);
    return response.data;
  },

  // Delete achievement
  delete: async (id: string): Promise<void> => {
    await objectiveInstance.delete(`/achievements/${id}`);
  },

  // Get statistics
  getStatistics: async (params?: { expectationId?: string; startDate?: string; endDate?: string }) => {
    const response = await objectiveInstance.get("/achievements/statistics", { params });
    return response.data;
  },

  // Get expectations for dropdown (if needed)
  getExpectations: async () => {
    const response = await objectiveInstance.get("/expectations");
    return response.data;
  },

  // Validate achievement value
  validateValue: (value: number, expectation?: any): { isValid: boolean; message?: string } => {
    if (value <= 0) {
      return { isValid: false, message: "Value must be greater than 0" };
    }

    return { isValid: true };
  },
};