import {
  OkrDashboardProgressOnMonthV2Dto,
  TeamLeadProgressOnMonthDto,
} from "@/OKR/dto/okrDashboardDto";

export const toNumber = (value: string | number | undefined | null) => {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
};

export const getLocalizedText = (
  value: { am?: string; en?: string } | string | undefined,
  language: string,
) => {
  // If value is already a string, return it
  if (typeof value === 'string') return value || '-';
  
  // If value is an object with am/en keys, extract the localized text
  if (value && typeof value === 'object') {
    return (language === "am" ? value?.am || value?.en : value?.en || value?.am) || "-";
  }
  
  // Fallback
  return "-";
};

export const getFirstNumber = (
  list: Array<{ count?: string; sum?: string; Progress?: number }> | undefined,
  key: "count" | "sum" | "Progress",
) => toNumber(list?.[0]?.[key]);

export const mapStatusTotals = (
  list: Array<{ status: string; total: string }> | undefined,
) =>
  (list ?? []).map((item) => ({
    status: item.status,
    total: toNumber(item.total),
  }));

export const mapMonthlyProgress = (
  list:
    | Array<TeamLeadProgressOnMonthDto | OkrDashboardProgressOnMonthV2Dto>
    | undefined,
) =>
  (list ?? []).slice(0, 12).map((item) => ({
    period: item.month
      ? `${item.year}-${String(item.month).padStart(2, "0")}`
      : item.timeframe || String(item.year || "-"),
    expected: toNumber(item.expectedValue),
    current: toNumber(item.currentValue),
  }));
