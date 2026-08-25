import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Files, RefreshCw, Search, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import i18n from "@/i18n";
import { Badge } from "@/shared/common/ui/badge";
import { Button } from "@/shared/common/ui/button";
import { Input } from "@/shared/common/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/common/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/shared/common/ui/tabs";
import EthiopianDatePickerModal, {
  convertEthiopianToGregorian,
} from "@/shared/common/form/fields/AmharicDatePicker";
import AllRecordsTable from "@/user-management/all-records/components/AllRecordsTable";
import { useAllRecords } from "@/user-management/all-records/hooks/useAllRecords";
import type {
  AllRecordsParams,
  RecordDirection,
} from "@/user-management/all-records/types";
import { useAuthUser } from "@/shared/hooks/useAuthUser";
import { useCombinedFilters } from "@/shared/hooks/useCombinedFilters";
import { cleanFilterParams } from "@/shared/utils/filterParams";

type Filters = {
  referenceNumber?: string;
  subject?: string;
  sender?: string;
  status?: string;
  fromCreatedAt?: string;
  toCreatedAt?: string;
};

type TextFilterKey = Exclude<keyof Filters, "fromCreatedAt" | "toCreatedAt">;
type FilterConfig =
  | {
      key: TextFilterKey;
      label: string;
      type: "text";
    }
  | {
      key: "createdAt";
      label: string;
      type: "dateRange";
      fromKey: "fromCreatedAt";
      toKey: "toCreatedAt";
    };

type ActiveFilterChip = {
  key: string;
  label: string;
  value: string;
  remove: () => void;
};

const PAGE_SIZE = 10;

const AllRecords = () => {
  const { t } = useTranslation();
  const [direction, setDirection] = useState<RecordDirection>("incoming");
  const allRecordsMutation = useAllRecords(direction);
  const { userDetails } = useAuthUser();
  const unitId = userDetails?.employee?.[0]?.unitId || "";
  const lang = i18n.language;

  const incomingFilters = useCombinedFilters<Filters>();
  const outgoingFilters = useCombinedFilters<Filters>();
  const activeFilterStore =
    direction === "incoming" ? incomingFilters : outgoingFilters;
  const activeFilters = activeFilterStore.filters;

  const [selectedFilterKey, setSelectedFilterKey] =
    useState<FilterConfig["key"]>("referenceNumber");
  const [filterInputValue, setFilterInputValue] = useState("");
  const [liveSearch, setLiveSearch] = useState<{
    key: string;
    value: string;
  } | null>(null);
  const [pageIndex, setPageIndex] = useState(0);
  // Mirror liveSearch so effects/handlers can check it without re-triggering on its change
  const liveSearchRef = useRef(liveSearch);
  liveSearchRef.current = liveSearch;
  const [fromDate, setFromDate] = useState<string>("");
  const [toDate, setToDate] = useState<string>("");
  const [fromDateDisplay, setFromDateDisplay] = useState<string>("");
  const [toDateDisplay, setToDateDisplay] = useState<string>("");
  const [showFromPicker, setShowFromPicker] = useState(false);
  const [showToPicker, setShowToPicker] = useState(false);

  const filterFields = useMemo<FilterConfig[]>(
    () => [
      {
        key: "referenceNumber",
        label: t("allRecords.reference"),
        type: "text",
      },
      { key: "subject", label: t("allRecords.subject"), type: "text" },
      { key: "sender", label: t("allRecords.sender"), type: "text" },
      { key: "status", label: t("allRecords.status"), type: "text" },
      {
        key: "createdAt",
        label: t("allRecords.created"),
        type: "dateRange",
        fromKey: "fromCreatedAt",
        toKey: "toCreatedAt",
      },
    ],
    [t],
  );

  const isFilterActive = useCallback(
    (field: FilterConfig) => {
      if (field.type === "dateRange") {
        return Boolean(
          activeFilters[field.fromKey] || activeFilters[field.toKey],
        );
      }

      return Boolean(activeFilters[field.key]);
    },
    [activeFilters],
  );

  const availableFilterFields = useMemo(
    () => filterFields.filter((field) => !isFilterActive(field)),
    [filterFields, isFilterActive],
  );

  const selectedFilter = useMemo(
    () =>
      availableFilterFields.find((field) => field.key === selectedFilterKey),
    [availableFilterFields, selectedFilterKey],
  );

  useEffect(() => {
    if (selectedFilter || availableFilterFields.length === 0) return;

    setSelectedFilterKey(availableFilterFields[0].key);
    setFilterInputValue("");
    setFromDate("");
    setToDate("");
    setFromDateDisplay("");
    setToDateDisplay("");
  }, [availableFilterFields, selectedFilter]);

  const filterParams = useMemo<AllRecordsParams>(
    () => ({
      take: PAGE_SIZE,
      skip: pageIndex * PAGE_SIZE,
      unitId,
      ...cleanFilterParams({
        ...activeFilters,
        // Inject live search into params — overrides nothing from chips
        ...(liveSearch ? { [liveSearch.key]: liveSearch.value } : {}),
      }),
    }),
    [unitId, pageIndex, activeFilters, liveSearch],
  );

  useEffect(() => {
    allRecordsMutation.mutate(filterParams);
  }, [direction, filterParams]);

  useEffect(() => {
    if (!selectedFilter) return;
    if (selectedFilter.type === "dateRange") return;

    const value = filterInputValue.trim();

    if (value.length < 3) {
      // Clear live search when input is too short; back to page one if a search was active
      if (liveSearchRef.current) {
        setLiveSearch(null);
        setPageIndex(0);
      }
      return;
    }

    const handler = setTimeout(() => {
      // Write to separate liveSearch state, NOT the filter store
      setLiveSearch({ key: selectedFilter.key, value });
      setPageIndex(0);
    }, 500);

    return () => clearTimeout(handler);
  }, [filterInputValue, selectedFilter]);

  const activeFilterChips = useMemo<ActiveFilterChip[]>(
    () =>
      filterFields.reduce<ActiveFilterChip[]>((chips, field) => {
        if (field.type === "dateRange") {
          const from = activeFilters[field.fromKey];
          const to = activeFilters[field.toKey];
          if (!from && !to) return chips;

          chips.push({
            key: field.key,
            label: field.label,
            value: [
              from ? `${t("common.from", "From")}: ${from}` : "",
              to ? `${t("common.to", "To")}: ${to}` : "",
            ]
              .filter(Boolean)
              .join(" - "),
            remove: () => {
              activeFilterStore.removeFilters([field.fromKey, field.toKey]);
              setPageIndex(0);
            },
          });
          return chips;
        }

        const value = activeFilters[field.key];
        if (!value) return chips;

        chips.push({
          key: field.key,
          label: field.label,
          value: String(value),
          remove: () => {
            activeFilterStore.removeFilter(field.key);
            setPageIndex(0);
          },
        });
        return chips;
      }, []),
    [activeFilterStore, activeFilters, filterFields, t],
  );

  const handleAddFilter = useCallback(() => {
    if (!selectedFilter) return;

    if (selectedFilter.type === "dateRange") {
      if (!fromDate && !toDate) return;
      activeFilterStore.setFilters({
        fromCreatedAt: fromDate,
        toCreatedAt: toDate,
      });
      setFromDate("");
      setToDate("");
      setFromDateDisplay("");
      setToDateDisplay("");
      setPageIndex(0);
      return;
    }

    const value = filterInputValue.trim();
    if (!value) return;

    activeFilterStore.setFilter(selectedFilter.key, value);
    setFilterInputValue("");
    setLiveSearch(null); // clear live search when promoting to chip
    setPageIndex(0);
  }, [activeFilterStore, filterInputValue, selectedFilter, fromDate, toDate]);

  const handleDirectionChange = (value: string) => {
    setDirection(value as RecordDirection);
    setFilterInputValue("");
    setLiveSearch(null);
    setPageIndex(0);
  };

  const records = allRecordsMutation.data?.items ?? [];

  return (
    <div className="w-full space-y-6 p-4 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold">
            <Files className="h-6 w-6 text-primary" /> {t("allRecords.title")}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {t("allRecords.description")}
          </p>
        </div>
        <span className="w-fit rounded-full bg-slate-100 px-3 py-1 text-sm font-medium dark:bg-slate-800">
          {t("allRecords.recordsCount", {
            count: allRecordsMutation.data?.count ?? 0,
          })}
        </span>
      </div>
      <Tabs value={direction} onValueChange={handleDirectionChange}>
        <TabsList>
          <TabsTrigger value="incoming">
            {t("allRecords.tabs.incoming")}
          </TabsTrigger>
          <TabsTrigger value="outgoing">
            {t("allRecords.tabs.outgoing")}
          </TabsTrigger>
        </TabsList>
      </Tabs>
      <div className="flex flex-col gap-2 w-full">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 w-full sm:w-auto">
          <Select
            value={selectedFilter?.key ?? ""}
            onValueChange={(val) => {
              setSelectedFilterKey(val as FilterConfig["key"]);
              setFilterInputValue("");
              setLiveSearch(null);
              if (liveSearchRef.current) setPageIndex(0);
              setFromDate("");
              setToDate("");
              setFromDateDisplay("");
              setToDateDisplay("");
            }}
            disabled={availableFilterFields.length === 0}
          >
            <SelectTrigger className="w-full sm:w-[200px]">
              <SelectValue placeholder={t("userRecord.Filter by")} />
            </SelectTrigger>
            <SelectContent>
              {availableFilterFields.map((field) => (
                <SelectItem key={field.key} value={field.key}>
                  {field.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {selectedFilter?.type === "dateRange" ? (
            <div className="flex flex-col sm:flex-row gap-2">
              {lang.startsWith("en") ? (
                <>
                  <label className="mt-2">From: </label>
                  <Input
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleAddFilter();
                    }}
                    className="w-[150px]"
                  />
                  <label className="mt-2">To: </label>
                  <Input
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleAddFilter();
                    }}
                    min={fromDate}
                    className="w-[150px]"
                  />
                </>
              ) : (
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative">
                    <label className="font-medium mr-2">ከ:</label>
                    <input
                      type="text"
                      value={fromDateDisplay}
                      readOnly
                      onClick={() => setShowFromPicker((prev) => !prev)}
                      className="border border-gray-300 dark:border-gray-700 rounded-md px-2 py-1.5 w-40 bg-white dark:bg-gray-800 cursor-pointer"
                      placeholder="ቀን ይምረጡ"
                    />
                    {showFromPicker && (
                      <div className="absolute z-50 mt-1 bg-white dark:bg-gray-800 shadow-lg rounded-md p-2">
                        <EthiopianDatePickerModal
                          value={fromDate}
                          onChange={(ethiopianDate: string) => {
                            const gregorianDate =
                              convertEthiopianToGregorian(ethiopianDate);
                            const formatted = gregorianDate
                              .toISOString()
                              .split("T")[0];
                            setFromDate(formatted);
                            setFromDateDisplay(ethiopianDate);
                            setShowFromPicker(false);
                          }}
                        />
                      </div>
                    )}
                  </div>

                  <div className="relative">
                    <label className="font-medium mr-2">እስከ:</label>
                    <input
                      type="text"
                      value={toDateDisplay}
                      readOnly
                      onClick={() => setShowToPicker((prev) => !prev)}
                      className="border border-gray-300 dark:border-gray-700 rounded-md px-2 py-1.5 w-40 bg-white dark:bg-gray-800 cursor-pointer"
                      placeholder="ቀን ይምረጡ"
                    />
                    {showToPicker && (
                      <div className="absolute z-50 mt-1 bg-white dark:bg-gray-800 shadow-lg rounded-md p-2">
                        <EthiopianDatePickerModal
                          value={toDate}
                          onChange={(ethiopianDate: string) => {
                            const gregorianDate =
                              convertEthiopianToGregorian(ethiopianDate);
                            const formatted = gregorianDate
                              .toISOString()
                              .split("T")[0];
                            setToDate(formatted);
                            setToDateDisplay(ethiopianDate);
                            setShowToPicker(false);
                          }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="relative w-full sm:w-[200px]">
              <Input
                type="text"
                className="pl-8"
                placeholder={`${t(
                  "userRecord.Search",
                )} ${selectedFilter?.label.toLowerCase() ?? ""}`}
                value={filterInputValue}
                onChange={(e) => setFilterInputValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    const value = filterInputValue.trim();
                    if (value.length < 3) return;
                    if (selectedFilter)
                      activeFilterStore.setFilter(selectedFilter.key, value);
                    setFilterInputValue("");
                    setLiveSearch(null);
                    setPageIndex(0);
                  }
                }}
                disabled={!selectedFilter}
              />
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
            </div>
          )}

          <Button
            type="button"
            variant="outline"
            onClick={handleAddFilter}
            disabled={
              !selectedFilter ||
              (selectedFilter.type === "dateRange"
                ? !fromDate && !toDate
                : !filterInputValue.trim())
            }
          >
            {t("common.add", "Add Filter")}
          </Button>
        </div>

        {activeFilterChips.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {activeFilterChips.map((filter) => (
              <Badge
                key={filter.key}
                variant="outline"
                className="flex items-center gap-1 rounded-md px-2 py-1 text-sm"
              >
                <span className="font-medium">{filter.label}:</span>
                <span>{filter.value}</span>
                <button
                  type="button"
                  onClick={filter.remove}
                  className="ml-1 rounded-sm p-0.5 hover:bg-gray-100 dark:hover:bg-gray-800"
                  aria-label={`${t("common.remove", "Remove")} ${filter.label}`}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </Badge>
            ))}
          </div>
        )}
      </div>
      {allRecordsMutation.isPending ? (
        <div className="h-64 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
      ) : allRecordsMutation.isError ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-8 text-center">
          <p className="text-sm text-red-700">
            {t("allRecords.apiUnavailable")}
          </p>
          <Button
            variant="outline"
            className="mt-4 gap-2"
            onClick={() => allRecordsMutation.mutate(filterParams)}
          >
            <RefreshCw className="h-4 w-4" /> {t("allRecords.retry")}
          </Button>
        </div>
      ) : records.length === 0 ? (
        <div className="rounded-lg border border-dashed p-12 text-center text-slate-500">
          <Files className="mx-auto mb-3 h-9 w-9" />
          <p className="font-medium">{t("allRecords.noRecordsFound")}</p>
        </div>
      ) : (
        <AllRecordsTable
          records={records}
          itemCount={allRecordsMutation.data?.count ?? 0}
          pageIndex={pageIndex}
          pageSize={PAGE_SIZE}
          onPageChange={setPageIndex}
        />
      )}
    </div>
  );
};

export default AllRecords;
