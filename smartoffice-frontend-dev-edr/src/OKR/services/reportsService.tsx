import objectiveInstance from "@/shared/services/objectiveInstance";


export interface CreateOkrReportDto {
  timeframe: "weekly" | "monthly" | "yearly";
  year: number;
  month: number;
  week: number;
  planYearId?: string;
}

export interface OkrReportDto extends CreateOkrReportDto {
  id: string;
  createdAt: string;
  updatedAt: string;
  amharicCreatedAt?: string;
  createdById?: string;
  updatedById?: string;
  employeePositionId?: string;
  startDate?: string;
  endDate?: string;
  amharicStartDate?: string;
  amharicEndDate?: string;
  reportDetails?: OkrReportDetailDto[];
  detailsCount?: number;
}

export interface OkrReportResponse {
  items: OkrReportDto[];
  count: number;
  
}

export interface OkrReportFilterParams {
  skip?: number;
  take?: number;
  search?: string;
  timeframe?: "weekly" | "monthly" | "yearly";
  year?: number;
  month?: number;
  week?: number;
  orderBy?: string;
}



export interface CreateOkrReportDetailDto {
  reportId: string;
  detailTaskId: string;
  remarks: string;
}

export interface OkrReportDetailDto extends CreateOkrReportDetailDto {
  id: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  updatedBy?: string;
  detailTask?: {
    id: string;
    name: {
      en: string;
      am: string;
    };
    description?: {
      en: string;
      am: string;
    };
  };
  report?: {
    id: string;
    timeframe: string;
    year: number;
    month?: number;
    week?: number;
  };
}

export interface OkrReportDetailResponse {
  items: OkrReportDetailDto[];
  count: number;
  
}

export interface OkrReportDetailFilterParams {
  reportId?: string;
  detailTaskId?: string;
  skip?: number;
  take?: number;
  orderBy?:string;
}
export const okrReportApi = {
  // Get all reports with filtering
  getAll: async (yearId:string,params?: OkrReportFilterParams): Promise<OkrReportResponse> => {
    const response = await objectiveInstance.get(`/okr-reports/list/${yearId}`, { params });
    return response.data;
  },

  // Get report by ID
  getById: async (id: string): Promise<OkrReportDto> => {
    const response = await objectiveInstance.get(`/okr-reports/${id}`);
    return response.data;
  },

  // Create new report
  create: async (data: CreateOkrReportDto): Promise<OkrReportDto> => {
    const response = await objectiveInstance.post("/okr-reports", data);
    return response.data;
  },

  // Update report
  update: async (id: string, data: Partial<CreateOkrReportDto>): Promise<OkrReportDto> => {
    const response = await objectiveInstance.put(`/okr-reports/${id}`, data);
    return response.data;
  },

  // Delete report
  delete: async (id: string): Promise<void> => {
    await objectiveInstance.delete(`/okr-reports/${id}`);
  },

  // Get timeframe options
  getTimeframeOptions: () => [
    { value: "weekly", label: "Weekly" },
    { value: "monthly", label: "Monthly" },
    { value: "yearly", label: "Yearly" },
  ],

  // Get month options
  getMonthOptions: () => [
    { value: 1, label: "January" },
    { value: 2, label: "February" },
    { value: 3, label: "March" },
    { value: 4, label: "April" },
    { value: 5, label: "May" },
    { value: 6, label: "June" },
    { value: 7, label: "July" },
    { value: 8, label: "August" },
    { value: 9, label: "September" },
    { value: 10, label: "October" },
    { value: 11, label: "November" },
    { value: 12, label: "December" },
  ],

  // Get week options (1-52)
  getWeekOptions: () => 
    Array.from({ length: 52 }, (_, i) => ({
      value: i + 1,
      label: `Week ${i + 1}`,
    })),

  // Get year options (current year -5 to +5)
  getYearOptions: () => {
    const currentYear = new Date().getFullYear();
    return Array.from({ length: 11 }, (_, i) => ({
      value: currentYear - 5 + i,
      label: (currentYear - 5 + i).toString(),
    }));
  },
};



export const okrReportDetailApi = {
  // Get all report details with filtering
  getAll: async (yearId:string, params?: OkrReportDetailFilterParams): Promise<OkrReportDetailResponse> => {
    const response = await objectiveInstance.get(`/okr-report-details/list/${yearId}`, { params });
    return response.data;
  },

  // Get report detail by ID
  getById: async (id: string): Promise<OkrReportDetailDto> => {
    const response = await objectiveInstance.get(`/okr-report-details/${id}`);
    return response.data;
  },

  // Create new report detail
  create: async (data: CreateOkrReportDetailDto): Promise<OkrReportDetailDto> => {
    const response = await objectiveInstance.post("/okr-report-details", data);
    return response.data;
  },

  // Update report detail
  update: async (id: string, data: Partial<CreateOkrReportDetailDto>): Promise<OkrReportDetailDto> => {
    const response = await objectiveInstance.put(`/okr-report-details/${id}`, data);
    return response.data;
  },

  // Delete report detail
  delete: async (id: string): Promise<void> => {
    await objectiveInstance.delete(`/okr-report-details/${id}`);
  },

  // Get details by report ID
  getByReportId: async (reportId: string, params?: OkrReportDetailFilterParams): Promise<OkrReportDetailResponse> => {
    const response = await objectiveInstance.get(`/okr-report-details/list/${reportId}`, {
      params
    });
    return response.data;
  },
};