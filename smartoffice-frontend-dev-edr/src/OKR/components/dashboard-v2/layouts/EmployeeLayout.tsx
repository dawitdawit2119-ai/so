// Employee Layout
import { UnifiedDashboardResponse, DashboardQueryParams, OkrEmployeeDashboardResponseDto } from "../../../types/okr-reports-v2.types";
import { EmployeeSummaryCards } from "../cards/EmployeeSummaryCards";
import { StatusBreakdownChart } from "../charts/StatusBreakdownChart";
import { TrendChart } from "../charts/TrendChart";
import { EmployeeTasksTable } from "../tables/EmployeeTasksTable";

interface EmployeeLayoutProps {
  data: UnifiedDashboardResponse;
  filters: DashboardQueryParams;
  onFilterChange: (filters: DashboardQueryParams) => void;
}

export const EmployeeLayout = ({ data, filters, onFilterChange }: EmployeeLayoutProps) => {
  const dashboardData = data.data as OkrEmployeeDashboardResponseDto;

  return (
    <div className="space-y-6">
      {/* Summary KPI Cards */}
      <EmployeeSummaryCards summary={dashboardData.employeeSummary} />

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Task Status Breakdown */}
        <StatusBreakdownChart data={dashboardData.detailTaskStatusProgress} />
        
        {/* Progress Trend */}
        {dashboardData.progressOnMonths && dashboardData.progressOnMonths.length > 0 && (
          <TrendChart data={dashboardData.progressOnMonths} />
        )}
      </div>

      {/* My Tasks Table */}
      {dashboardData.detailTaskProgress && dashboardData.detailTaskProgress.length > 0 && (
        <EmployeeTasksTable tasks={dashboardData.detailTaskProgress} />
      )}
    </div>
  );
};
