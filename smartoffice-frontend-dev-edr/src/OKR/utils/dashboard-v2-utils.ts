// Dashboard V2 Utility Functions

import { LocaleValidationDto } from "../types/okr-reports-v2.types";

/**
 * Get localized name from LocaleValidationDto
 */
export const getLocaleName = (
  name: LocaleValidationDto | null | undefined,
  locale: string = "en"
): string => {
  if (!name) return "N/A";
  return locale === "am" ? name.am : name.en;
};

/**
 * Parse decimal string from API to number
 */
export const parseDecimal = (value: string | null | undefined): number => {
  if (!value) return 0;
  const parsed = parseFloat(value);
  return isNaN(parsed) ? 0 : parsed;
};

/**
 * Get progress color class based on percentage
 */
export const getProgressColor = (progress: number | null | undefined): string => {
  if (progress === null || progress === undefined) return "text-gray-500 bg-gray-50";
  if (progress >= 80) return "text-green-600 bg-green-50 border-green-200";
  if (progress >= 50) return "text-amber-600 bg-amber-50 border-amber-200";
  return "text-red-600 bg-red-50 border-red-200";
};

/**
 * Get progress text color (without background)
 */
export const getProgressTextColor = (progress: number | null | undefined): string => {
  if (progress === null || progress === undefined) return "text-gray-500";
  if (progress >= 80) return "text-green-600";
  if (progress >= 50) return "text-amber-600";
  return "text-red-600";
};

/**
 * Format progress percentage for display
 */
export const formatProgress = (progress: number | null | undefined): string => {
  if (progress === null || progress === undefined) return "—";
  return `${progress.toFixed(1)}%`;
};

/**
 * Format decimal number for display
 */
export const formatDecimal = (value: string | number | null | undefined, decimals: number = 2): string => {
  if (value === null || value === undefined) return "0";
  const num = typeof value === "string" ? parseDecimal(value) : value;
  return num.toFixed(decimals);
};

/**
 * Get status label
 */
export const getStatusLabel = (status: string): string => {
  const statusMap: Record<string, string> = {
    notStarted: "Not Started",
    inProgress: "In Progress",
    completed: "Completed",
  };
  return statusMap[status] || status;
};

/**
 * Get status color
 */
export const getStatusColor = (status: string): string => {
  const colorMap: Record<string, string> = {
    notStarted: "bg-gray-100 text-gray-700 border-gray-300",
    inProgress: "bg-blue-100 text-blue-700 border-blue-300",
    completed: "bg-green-100 text-green-700 border-green-300",
  };
  return colorMap[status] || "bg-gray-100 text-gray-700";
};

/**
 * Get month name for Ethiopian calendar
 */
export const getEthiopianMonthName = (month: number): string => {
  const months = [
    "Meskerem", "Tikimt", "Hidar", "Tahsas", "Tir", "Yekatit",
    "Megabit", "Miazia", "Ginbot", "Sene", "Hamle", "Nehase", "Pagume"
  ];
  return months[month - 1] || `Month ${month}`;
};

/**
 * Build breadcrumb trail from context hierarchy
 */
export interface BreadcrumbItem {
  label: string;
  contextPositionId?: string;
  isActive: boolean;
}

export const buildBreadcrumbTrail = (
  hierarchy: Array<{ name: string; positionId: string }>,
  currentName: string
): BreadcrumbItem[] => {
  const trail: BreadcrumbItem[] = hierarchy.map((item, index) => ({
    label: item.name,
    contextPositionId: item.positionId,
    isActive: false,
  }));

  trail.push({
    label: currentName,
    isActive: true,
  });

  return trail;
};

/**
 * Format timeframe label for filters
 */
export const getTimeframeLabel = (
  timeframe?: string,
  month?: number,
  quarter?: number,
  monthFrom?: number,
  monthTo?: number
): string => {
  if (timeframe === "monthly" && month) {
    return `${getEthiopianMonthName(month)}`;
  }
  if (timeframe === "quarterly" && quarter) {
    return `Q${quarter}`;
  }
  if (monthFrom && monthTo) {
    return `${getEthiopianMonthName(monthFrom)} - ${getEthiopianMonthName(monthTo)}`;
  }
  if (timeframe === "yearly") {
    return "Full Year";
  }
  return "All Time";
};

/**
 * Get position type label
 */
export const getPositionTypeLabel = (key: string): string => {
  const labels: Record<string, string> = {
    DEPUTY: "Deputy",
    DIRECTOR: "Director",
    TEAM_LEADER: "Team Leader",
    EMPLOYEE: "Employee",
  };
  return labels[key] || key;
};

/**
 * Validate Ethiopian month (1-13)
 */
export const isValidEthiopianMonth = (month: number): boolean => {
  return month >= 1 && month <= 13;
};

/**
 * Validate quarter (1-4)
 */
export const isValidQuarter = (quarter: number): boolean => {
  return quarter >= 1 && quarter <= 4;
};

/**
 * Get quarter from month
 */
export const getQuarterFromMonth = (month: number): number => {
  if (month <= 3) return 1;
  if (month <= 6) return 2;
  if (month <= 9) return 3;
  return 4;
};

/**
 * Get months in quarter
 */
export const getMonthsInQuarter = (quarter: number): number[] => {
  const quarters: Record<number, number[]> = {
    1: [1, 2, 3],
    2: [4, 5, 6],
    3: [7, 8, 9],
    4: [10, 11, 12],
  };
  return quarters[quarter] || [];
};

/**
 * Calculate delta between expected and achieved
 */
export const calculateDelta = (expected: string | number, achieved: string | number): number => {
  const exp = typeof expected === "string" ? parseDecimal(expected) : expected;
  const ach = typeof achieved === "string" ? parseDecimal(achieved) : achieved;
  return ach - exp;
};

/**
 * Format delta with sign
 */
export const formatDelta = (delta: number): string => {
  if (delta > 0) return `+${delta.toFixed(2)}`;
  if (delta < 0) return delta.toFixed(2);
  return "0.00";
};

/**
 * Get delta color class
 */
export const getDeltaColor = (delta: number): string => {
  if (delta > 0) return "text-green-600";
  if (delta < 0) return "text-red-600";
  return "text-gray-600";
};
