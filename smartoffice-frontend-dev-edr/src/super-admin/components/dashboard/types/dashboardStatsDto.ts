export interface DashboardStatsDto {
  totalOrgs: number;
  pendingRequests: number;
  orgAdmins: number;
  percentChanges: {
    orgs: number;
    pending: number;
    admins: number;
  };
}
