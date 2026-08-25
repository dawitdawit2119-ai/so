// OKR Performance Dashboard V2 - Main Page
import { useState, useEffect } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useOkrDashboard } from "../hooks/useOkrDashboardV2";
import { DashboardQueryParams } from "../types/okr-reports-v2.types";
import { HierarchyBreadcrumb } from "../components/dashboard-v2/HierarchyBreadcrumb";
import { DashboardFilterBar } from "../components/dashboard-v2/DashboardFilterBar";
import { DeputyDirectorLayout } from "../components/dashboard-v2/layouts/DeputyDirectorLayout";
import { TeamLeadLayout } from "../components/dashboard-v2/layouts/TeamLeadLayout";
import { EmployeeLayout } from "../components/dashboard-v2/layouts/EmployeeLayout";
import Loader from "@/record-management/components/Loader/loader";
import { Alert, AlertDescription } from "@/shared/common/ui/alert";
import { AlertCircle } from "lucide-react";

export default function OkrDashboardV2Page() {
  const { yearId } = useParams<{ yearId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { t } = useTranslation();

  // Build filters from URL params
  const [filters, setFilters] = useState<DashboardQueryParams>(() => {
    const params: DashboardQueryParams = {};
    
    if (searchParams.get("contextPositionId")) {
      params.contextPositionId = searchParams.get("contextPositionId")!;
    }
    if (searchParams.get("timeframe")) {
      params.timeframe = searchParams.get("timeframe") as any;
    }
    if (searchParams.get("month")) {
      params.month = parseInt(searchParams.get("month")!);
    }
    if (searchParams.get("quarter")) {
      params.quarter = parseInt(searchParams.get("quarter")!);
    }
    if (searchParams.get("monthFrom")) {
      params.monthFrom = parseInt(searchParams.get("monthFrom")!);
    }
    if (searchParams.get("monthTo")) {
      params.monthTo = parseInt(searchParams.get("monthTo")!);
    }
    if (searchParams.get("goalId")) {
      params.goalId = searchParams.get("goalId")!;
    }
    if (searchParams.get("employeeId")) {
      params.employeeId = searchParams.get("employeeId")!;
    }
    if (searchParams.get("view")) {
      params.view = searchParams.get("view") as any;
    }

    return params;
  });

  // Fetch dashboard data
  const { data, isLoading, error } = useOkrDashboard(yearId!, filters);

  // Update URL when filters change
  const handleFilterChange = (newFilters: DashboardQueryParams) => {
    setFilters(newFilters);
    
    // Update URL params
    const params = new URLSearchParams();
    Object.entries(newFilters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        params.set(key, String(value));
      }
    });
    setSearchParams(params);
  };

  const handleClearFilters = () => {
    setFilters({});
    setSearchParams(new URLSearchParams());
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader />
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="max-w-screen-2xl mx-auto px-4 py-6">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            {t("dashboard.errorLoadingData", "Error loading dashboard data")}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  // No data state
  if (!data) {
    return (
      <div className="max-w-screen-2xl mx-auto px-4 py-6">
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            {t("dashboard.noData", "No dashboard data available")}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  // Render role-specific layout
  const renderLayout = () => {
    switch (data.dashboardRole) {
      case "deputy":
      case "director":
        return <DeputyDirectorLayout data={data} filters={filters} onFilterChange={handleFilterChange} />;
      case "teamLead":
        return <TeamLeadLayout data={data} filters={filters} onFilterChange={handleFilterChange} />;
      case "employee":
        return <EmployeeLayout data={data} filters={filters} onFilterChange={handleFilterChange} />;
      default:
        return (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {t("dashboard.unknownRole", "Unknown dashboard role")}: {data.dashboardRole}
            </AlertDescription>
          </Alert>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-screen-2xl mx-auto px-4 py-6">
        {/* Breadcrumb */}
        <div className="mb-4">
          <HierarchyBreadcrumb
            items={[
              { 
                label: t("dashboard.performanceDashboard", "Performance Dashboard"), 
                isActive: true 
              }
            ]}
            onNavigate={(contextPositionId) => {
              if (contextPositionId) {
                handleFilterChange({ ...filters, contextPositionId });
              }
            }}
          />
        </div>

        {/* Filter Bar */}
        <div className="mb-6">
          <DashboardFilterBar
            filters={filters}
            appliedFilters={data.data.appliedFilter}
            onFilterChange={handleFilterChange}
            onClearFilters={handleClearFilters}
          />
        </div>

        {/* Role-specific layout */}
        {renderLayout()}
      </div>
    </div>
  );
}
