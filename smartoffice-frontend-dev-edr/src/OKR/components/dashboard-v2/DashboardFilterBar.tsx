// Dashboard Filter Bar Component
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Filter, X, Search, Calendar } from "lucide-react";
import { Button } from "@/shared/common/ui/button";
import { Input } from "@/shared/common/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/common/ui/select";
import { Badge } from "@/shared/common/ui/badge";
import { Card } from "@/shared/common/ui/card";
import { DashboardQueryParams, AppliedFilter, TaskStatus } from "../../types/okr-reports-v2.types";
import { getTimeframeLabel, getEthiopianMonthName } from "../../utils/dashboard-v2-utils";

interface DashboardFilterBarProps {
  filters: DashboardQueryParams;
  appliedFilters?: AppliedFilter;
  onFilterChange: (filters: DashboardQueryParams) => void;
  onClearFilters: () => void;
}

export const DashboardFilterBar = ({
  filters,
  appliedFilters,
  onFilterChange,
  onClearFilters,
}: DashboardFilterBarProps) => {
  const { t } = useTranslation();
  const [isExpanded, setIsExpanded] = useState(false);

  const handleTimePresetChange = (preset: string) => {
    const currentYear = new Date().getFullYear();
    
    switch (preset) {
      case "monthly":
        onFilterChange({ ...filters, timeframe: "monthly", year: currentYear, monthFrom: undefined, monthTo: undefined, quarter: undefined });
        break;
      case "quarterly":
        onFilterChange({ ...filters, timeframe: "quarterly", year: currentYear, monthFrom: undefined, monthTo: undefined });
        break;
      case "6-months":
        onFilterChange({ ...filters, monthFrom: 1, monthTo: 6, year: currentYear, timeframe: undefined, quarter: undefined });
        break;
      case "9-months":
        onFilterChange({ ...filters, monthFrom: 1, monthTo: 9, year: currentYear, timeframe: undefined, quarter: undefined });
        break;
      case "yearly":
        onFilterChange({ ...filters, timeframe: "yearly", year: currentYear, monthFrom: undefined, monthTo: undefined, quarter: undefined, month: undefined });
        break;
      default:
        break;
    }
  };

  const handleMonthChange = (month: string) => {
    onFilterChange({ ...filters, month: parseInt(month) });
  };

  const handleQuarterChange = (quarter: string) => {
    onFilterChange({ ...filters, quarter: parseInt(quarter) });
  };

  const handleSearchChange = (search: string) => {
    onFilterChange({ ...filters, search, page: 1 });
  };

  const handleStatusChange = (status: string) => {
    onFilterChange({
      ...filters,
      status: status === "all" ? undefined : (status as TaskStatus),
      page: 1,
    });
  };

  const removeFilter = (key: string) => {
    const newFilters = { ...filters };
    delete (newFilters as any)[key];
    onFilterChange(newFilters);
  };

  const getActiveFiltersCount = (): number => {
    let count = 0;
    if (filters.timeframe) count++;
    if (filters.month) count++;
    if (filters.quarter) count++;
    if (filters.monthFrom) count++;
    if (filters.search) count++;
    if (filters.status) count++;
    return count;
  };

  const activeFiltersCount = getActiveFiltersCount();

  return (
    <Card className="p-4 mb-6">
      <div className="space-y-4">
        {/* Top row - Quick presets and toggle */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <Filter className="w-4 h-4" />
            {t("dashboard.filters", "Filters")}
            {activeFiltersCount > 0 && (
              <Badge variant="secondary" className="ml-1">
                {activeFiltersCount}
              </Badge>
            )}
          </div>

          {/* Time Presets */}
          <div className="flex flex-wrap gap-2">
            <Button
              variant={filters.timeframe === "monthly" ? "default" : "outline"}
              size="sm"
              onClick={() => handleTimePresetChange("monthly")}
            >
              {t("dashboard.monthly", "Monthly")}
            </Button>
            <Button
              variant={filters.timeframe === "quarterly" ? "default" : "outline"}
              size="sm"
              onClick={() => handleTimePresetChange("quarterly")}
            >
              {t("dashboard.quarterly", "Quarterly")}
            </Button>
            <Button
              variant={filters.monthFrom === 1 && filters.monthTo === 6 ? "default" : "outline"}
              size="sm"
              onClick={() => handleTimePresetChange("6-months")}
            >
              {t("dashboard.6months", "6 Months")}
            </Button>
            <Button
              variant={filters.monthFrom === 1 && filters.monthTo === 9 ? "default" : "outline"}
              size="sm"
              onClick={() => handleTimePresetChange("9-months")}
            >
              {t("dashboard.9months", "9 Months")}
            </Button>
            <Button
              variant={filters.timeframe === "yearly" ? "default" : "outline"}
              size="sm"
              onClick={() => handleTimePresetChange("yearly")}
            >
              {t("dashboard.fullYear", "Full Year")}
            </Button>
          </div>

          <div className="ml-auto flex gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              {isExpanded ? t("common.less", "Less") : t("common.more", "More")} {t("common.filters", "Filters")}
            </Button>
            {activeFiltersCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onClearFilters}
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <X className="w-4 h-4 mr-1" />
                {t("common.clear", "Clear")}
              </Button>
            )}
          </div>
        </div>

        {/* Expanded filters */}
        {isExpanded && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t">
            {/* Month selector */}
            {filters.timeframe === "monthly" && (
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  <Calendar className="w-4 h-4 inline mr-1" />
                  {t("dashboard.selectMonth", "Select Month")}
                </label>
                <Select value={filters.month?.toString()} onValueChange={handleMonthChange}>
                  <SelectTrigger>
                    <SelectValue placeholder={t("dashboard.selectMonth", "Select Month")} />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 13 }, (_, i) => i + 1).map((m) => (
                      <SelectItem key={m} value={m.toString()}>
                        {getEthiopianMonthName(m)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Quarter selector */}
            {filters.timeframe === "quarterly" && (
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  {t("dashboard.selectQuarter", "Select Quarter")}
                </label>
                <Select value={filters.quarter?.toString()} onValueChange={handleQuarterChange}>
                  <SelectTrigger>
                    <SelectValue placeholder={t("dashboard.selectQuarter", "Select Quarter")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">Q1</SelectItem>
                    <SelectItem value="2">Q2</SelectItem>
                    <SelectItem value="3">Q3</SelectItem>
                    <SelectItem value="4">Q4</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Search */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                <Search className="w-4 h-4 inline mr-1" />
                {t("common.search", "Search")}
              </label>
              <Input
                type="text"
                placeholder={t("dashboard.searchPlaceholder", "Search...")}
                value={filters.search || ""}
                onChange={(e) => handleSearchChange(e.target.value)}
              />
            </div>

            {/* Status filter */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                {t("common.status", "Status")}
              </label>
              <Select value={filters.status || "all"} onValueChange={handleStatusChange}>
                <SelectTrigger>
                  <SelectValue placeholder={t("common.allStatuses", "All Statuses")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("common.all", "All")}</SelectItem>
                  <SelectItem value="notStarted">{t("status.notStarted", "Not Started")}</SelectItem>
                  <SelectItem value="inProgress">{t("status.inProgress", "In Progress")}</SelectItem>
                  <SelectItem value="completed">{t("status.completed", "Completed")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        {/* Applied filter chips */}
        {appliedFilters && (
          <div className="flex flex-wrap gap-2 pt-2 border-t">
            <span className="text-sm text-gray-600">{t("dashboard.appliedFilters", "Applied")}:</span>
            {appliedFilters.timeframe && (
              <Badge variant="secondary" className="gap-1">
                {getTimeframeLabel(
                  appliedFilters.timeframe,
                  appliedFilters.month,
                  appliedFilters.quarter,
                  appliedFilters.monthFrom,
                  appliedFilters.monthTo
                )}
                <button onClick={() => removeFilter("timeframe")} className="ml-1 hover:text-red-600">
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            )}
            {filters.search && (
              <Badge variant="secondary" className="gap-1">
                Search: {filters.search}
                <button onClick={() => removeFilter("search")} className="ml-1 hover:text-red-600">
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            )}
            {filters.status && (
              <Badge variant="secondary" className="gap-1">
                Status: {filters.status}
                <button onClick={() => removeFilter("status")} className="ml-1 hover:text-red-600">
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            )}
          </div>
        )}
      </div>
    </Card>
  );
};
