// Team Lead Layout
import { UnifiedDashboardResponse, DashboardQueryParams, OkrTeamLeadDashboardResponseDto } from "../../../types/okr-reports-v2.types";
import { TeamSummaryCards } from "../cards/TeamSummaryCards";
import { StatusBreakdownChart } from "../charts/StatusBreakdownChart";
import { TrendChart } from "../charts/TrendChart";
import { EmployeeComparisonTable } from "../tables/EmployeeComparisonTable";
import { DetailTasksTable } from "../tables/DetailTasksTable";

interface TeamLeadLayoutProps {
  data: UnifiedDashboardResponse;
  filters: DashboardQueryParams;
  onFilterChange: (filters: DashboardQueryParams) => void;
}

export const TeamLeadLayout = ({ data, filters, onFilterChange }: TeamLeadLayoutProps) => {
  const dashboardData = data.data as OkrTeamLeadDashboardResponseDto;

  const handleEmployeeDrillDown = (employeeId: string) => {
    onFilterChange({ ...filters, employeeId, view: "employee" });
  };

  return (
    <div className="space-y-6">
      {/* Summary KPI Cards */}
      <TeamSummaryCards summary={dashboardData.teamSummary} />

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Task Status Breakdown */}
        <StatusBreakdownChart data={dashboardData.detailTaskStatusProgress} />
        
        {/* Progress Trend */}
        {dashboardData.progressOnMonths && dashboardData.progressOnMonths.length > 0 && (
          <TrendChart data={dashboardData.progressOnMonths} />
        )}
      </div>

      {/* Main Content - Conditional based on view */}
      {dashboardData.view === "summary" ? (
        // Show Employee Comparison Table
        <EmployeeComparisonTable 
          employees={dashboardData.employeeProgress}
          onDrillDown={handleEmployeeDrillDown}
        />
      ) : (
        // Show Detail Tasks for selected employee
        <div className="space-y-6">
          {dashboardData.detailTaskProgress && dashboardData.detailTaskProgress.length > 0 && (
            <DetailTasksTable 
              detailTasks={dashboardData.detailTaskProgress.map(task => ({
                ...task,
                employeeId: null,
                employeePositionId: null,
                employeeName: null,
              }))}
              showAssignee={false}
            />
          )}
        </div>
      )}
    </div>
  );
};
