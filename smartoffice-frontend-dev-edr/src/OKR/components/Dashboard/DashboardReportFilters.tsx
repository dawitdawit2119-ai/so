import { useEffect, useState } from "react";
import { Filter, RotateCcw, Search, X } from "lucide-react";

import { Button } from "@/shared/common/ui/button";
import { Input } from "@/shared/common/ui/input";
import { Label } from "@/shared/common/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/common/ui/select";
import { OkrDashboardQueryParams } from "@/OKR/services/okrDashboardService";
import { DashboardT } from "./types";

type FilterFormState = {
  positionId: string;
  employeePositionId: string;
  employeeId: string;
  timeframe: string;
  year: string;
  month: string;
  week: string;
};

const EMPTY_FORM: FilterFormState = {
  positionId: "",
  employeePositionId: "",
  employeeId: "",
  timeframe: "",
  year: "",
  month: "",
  week: "",
};

const toNumberParam = (value: string) => {
  if (!value.trim()) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
};

const toFormState = (params: OkrDashboardQueryParams): FilterFormState => ({
  positionId: params.positionId ?? "",
  employeePositionId: params.employeePositionId ?? "",
  employeeId: params.employeeId ?? "",
  timeframe: params.timeframe ?? "",
  year: params.year?.toString() ?? "",
  month: params.month?.toString() ?? "",
  week: params.week?.toString() ?? "",
});

const toQueryParams = (form: FilterFormState): OkrDashboardQueryParams => ({
  positionId: form.positionId.trim() || undefined,
  employeePositionId: form.employeePositionId.trim() || undefined,
  employeeId: form.employeeId.trim() || undefined,
  timeframe: form.timeframe
    ? (form.timeframe as OkrDashboardQueryParams["timeframe"])
    : undefined,
  year: toNumberParam(form.year),
  month: toNumberParam(form.month),
  week: toNumberParam(form.week),
});

export const DashboardReportFilters = ({
  value,
  onApply,
  t,
}: {
  value: OkrDashboardQueryParams;
  onApply: (value: OkrDashboardQueryParams) => void;
  t: DashboardT;
}) => {
  const [form, setForm] = useState<FilterFormState>(() => toFormState(value));
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setForm(toFormState(value));
  }, [value]);

  const updateField = (field: keyof FilterFormState, nextValue: string) => {
    setForm((prev) => ({ ...prev, [field]: nextValue }));
  };

  const handleApply = () => {
    onApply(toQueryParams(form));
  };

  const handleClear = () => {
    setForm(EMPTY_FORM);
    onApply({});
  };

  const activeFilterCount = Object.values(value).filter(
    (item) => item !== undefined && item !== "",
  ).length;

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-sm font-semibold text-gray-950 dark:text-white">
            <Filter className="h-4 w-4 text-primary" />
            {t("okrDashboard.reportFilters", "Report filters")}
            {activeFilterCount > 0 && (
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                {activeFilterCount}
              </span>
            )}
          </h2>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            {t(
              "okrDashboard.reportFiltersCollapsedDescription",
              "Use filters to drill into timeframe, year, position, or employee metrics.",
            )}
          </p>
        </div>
        <div className="flex gap-2">
          {activeFilterCount > 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleClear}
              className="h-9 gap-2"
            >
              <RotateCcw className="h-4 w-4" />
              {t("common.clear", "Clear")}
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsOpen((prev) => !prev)}
            className="h-9 gap-2"
            aria-expanded={isOpen}
          >
            {isOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Filter className="h-4 w-4" />
            )}
            {isOpen
              ? t("common.close", "Close")
              : t("okrDashboard.filters", "Filters")}
          </Button>
        </div>
      </div>

      {isOpen && (
        <>
          <div className="my-4 border-t border-gray-100 dark:border-gray-800" />
          <div className="mb-4 flex justify-end gap-2">
            {/* <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleClear}
              className="h-9 gap-2"
            >
              <RotateCcw className="h-4 w-4" />
              {t("common.clear", "Clear")}
            </Button> */}
            <Button
              type="button"
              size="sm"
              onClick={handleApply}
              className="h-9 gap-2"
            >
              <Search className="h-4 w-4" />
              {t("common.apply", "Apply")}
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
            {/* <div className="space-y-1.5">
          <Label htmlFor="okr-position-id" className="text-xs">
            {t("okrDashboard.positionId", "Position ID")}
          </Label>
          <Input
            id="okr-position-id"
            value={form.positionId}
            onChange={(event) => updateField("positionId", event.target.value)}
            placeholder={t("okrDashboard.positionIdPlaceholder", "positionId")}
            className="h-9"
          />
        </div> */}
            {/* <div className="space-y-1.5">
          <Label htmlFor="okr-employee-position-id" className="text-xs">
            {t("okrDashboard.employeePositionId", "Employee position ID")}
          </Label>
          <Input
            id="okr-employee-position-id"
            value={form.employeePositionId}
            onChange={(event) =>
              updateField("employeePositionId", event.target.value)
            }
            placeholder={t(
              "okrDashboard.employeePositionIdPlaceholder",
              "employeePositionId",
            )}
            className="h-9"
          />
        </div> */}
            {/* <div className="space-y-1.5">
          <Label htmlFor="okr-employee-id" className="text-xs">
            {t("okrDashboard.employeeId", "Employee ID")}
          </Label>
          <Input
            id="okr-employee-id"
            value={form.employeeId}
            onChange={(event) => updateField("employeeId", event.target.value)}
            placeholder={t("okrDashboard.employeeIdPlaceholder", "employeeId")}
            className="h-9"
          />
        </div> */}
            {/* <div className="space-y-1.5">
              <Label htmlFor="okr-timeframe" className="text-xs">
                {t("okrDashboard.timeframe", "Timeframe")}
              </Label>
              <Select
                value={form.timeframe || "__none"}
                onValueChange={(value) =>
                  updateField("timeframe", value === "__none" ? "" : value)
                }
              >
                <SelectTrigger id="okr-timeframe" className="h-9">
                  <SelectValue
                    placeholder={t(
                      "okrDashboard.selectTimeframe",
                      "Select timeframe",
                    )}
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none">--</SelectItem>
                  <SelectItem value="yearly">yearly</SelectItem>
                  <SelectItem value="quarterly">quarterly</SelectItem>
                  <SelectItem value="monthly">monthly</SelectItem>
                  <SelectItem value="weekly">weekly</SelectItem>
                  <SelectItem value="daily">daily</SelectItem>
                </SelectContent>
              </Select>
            </div> */}
            <div className="space-y-1.5">
              <Label htmlFor="okr-year" className="text-xs">
                {t("okrDashboard.year", "Year")}
              </Label>
              <Input
                id="okr-year"
                type="number"
                value={form.year}
                onChange={(event) => updateField("year", event.target.value)}
                placeholder={t("okrDashboard.yearPlaceholder", "year")}
                className="h-9"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="okr-month" className="text-xs">
                {t("okrDashboard.month", "Month")}
              </Label>
              <Input
                id="okr-month"
                type="number"
                min={1}
                max={13}
                value={form.month}
                onChange={(event) => updateField("month", event.target.value)}
                placeholder={t("okrDashboard.monthPlaceholder", "month")}
                className="h-9"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="okr-week" className="text-xs">
                {t("okrDashboard.week", "Week")}
              </Label>
              <Input
                id="okr-week"
                type="number"
                min={1}
                value={form.week}
                onChange={(event) => updateField("week", event.target.value)}
                placeholder={t("okrDashboard.weekPlaceholder", "week")}
                className="h-9"
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
};
