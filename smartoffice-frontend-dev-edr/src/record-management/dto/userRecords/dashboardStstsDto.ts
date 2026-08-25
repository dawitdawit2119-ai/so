// src/features/dashboard/types/dashboardStatsDto.ts

export interface DashboardStatsDto {
  totalUsers: number;
  activeUsers: number;
  totalRecords: number;
  pendingRecords: number;
  completedRecords: number;
  revenueToday: number;
  revenueThisMonth: number;
  topDepartments: {
    name: string;
    recordsCount: number;
  }[];
  lastUpdated: string; // ISO date string
}
