// Deputy/Director Layout
import { UnifiedDashboardResponse, DashboardQueryParams, OkrDeputyDashboardResponseDto } from "../../../types/okr-reports-v2.types";
import { OrgSummaryCards } from "../cards/OrgSummaryCards";
import { StatusBreakdownChart } from "../charts/StatusBreakdownChart";
import { PositionComparisonTable } from "../tables/PositionComparisonTable";
import { GoalsTable } from "../tables/GoalsTable";
import { MajorTasksTable } from "../tables/MajorTasksTable";

interface DeputyDirectorLayoutProps {
  data: UnifiedDashboardResponse;
  filters: DashboardQueryParams;
  onFilterChange: (filters: DashboardQueryParams) => void;
}

export const DeputyDirectorLayout = ({ data, filters, onFilterChange }: DeputyDirectorLayoutProps) => {
  const dashboardData = data.data as OkrDeputyDashboardResponseDto;

  const handlePositionDrillDown = (positionId: string) => {
    onFilterChange({ ...filters, contextPositionId: positionId, view: "position" });
  };

  const handleGoalDrillDown = (goalId: string) => {
    onFilterChange({ ...filters, goalId });
  };

  return (
    <div className="space-y-6">
      {/* Summary KPI Cards */}
      <OrgSummaryCards summary={dashboardData.orgSummary} />

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Goal Status Breakdown Chart */}
        <StatusBreakdownChart data={dashboardData.overallGoalProgress} />
        
        {/* Can add another chart here if needed (e.g., Achievement trend) */}
      </div>

      {/* Main Content - Conditional based on view */}
      {dashboardData.view === "summary" ? (
        // Show Position Comparison Table
        <PositionComparisonTable 
          positions={dashboardData.positionProgress}
          onDrillDown={handlePositionDrillDown}
        />
      ) : (
        // Show Goals and Major Tasks cascade
        <div className="space-y-6">
          {/* Goals Table */}
          {dashboardData.goals && dashboardData.goals.length > 0 && (
            <GoalsTable 
              goals={dashboardData.goals} 
              onDrillDown={handleGoalDrillDown}
            />
          )}

          {/* Major Tasks Table (shown when goal is selected) */}
          {filters.goalId && dashboardData.majorTaskProgress && dashboardData.majorTaskProgress.length > 0 && (
            <MajorTasksTable majorTasks={dashboardData.majorTaskProgress} />
          )}
        </div>
      )}
    </div>
  );
};
