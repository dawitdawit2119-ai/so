import { useState, useEffect, useMemo, useCallback } from "react";
import React from "react";
import HeaderSection from "../headerSection";
import { t } from "i18next";
import { useSearchParams } from "react-router-dom";

import { DataTable } from "@/record-management/common/DataTable";
import { Button } from "@/shared/common/ui/button";
import {
  CombinedFilterBar,
  CombinedFilterField,
} from "@/shared/components/filters/CombinedFilterBar";
import { useCCIncomingRecords } from "@/record-management/components/hooks/useCCIncomingRecords";
import useCanAssignRecord from "@/record-management/components/hooks/useCanAssignRecord";
import { CCIncomingRecordsColumns } from "./ccIncomingRecordsColumns";
import Loader from "@/record-management/components/Loader/loader";
import { getCCIncoming } from "@/record-management/services/api/incomingRecordService";
import { useLocalizedName } from "@/shared/common/localizedName";
import { useAuthUser } from "@/shared/hooks/useAuthUser";
import { useCombinedFilters } from "@/shared/hooks/useCombinedFilters";
import { useUserDetail } from "../../hooks/useUserDetail";
import { MeDto } from "@/shared/dto/user/meDto";
import secretaryList from "@/record-management/common/secretaryViewList";
import DelegationView from "@/record-management/common/DelegationView";
import ReadOnlyBanner from "@/record-management/common/ReadOnlyBanner";
import { useDelegationAccess } from "@/shared/hooks/useDelegationAccess";
import { FilterParams } from "@/shared/utils/filterParams";

const CCIncomingRecords = () => {
  const [statusFilter, setStatusFilter] = useState<string>("");
  const localizedName = useLocalizedName();
  const { userDetails } = useAuthUser();
  const { permissionKeys } = useUserDetail(userDetails as MeDto);
  const isSecretary = permissionKeys.includes("can:viewParentPositionRecord");
  const selfFilters = useCombinedFilters<FilterParams>();
  const parentFilters = useCombinedFilters<FilterParams>();
  const [searchParamsUrl, setSearchParamsUrl] = useSearchParams();
  const urlPage = Number(searchParamsUrl.get("page") || 1);
  const initialView = searchParamsUrl.get("view") || "self";
  const [liveSearch, setLiveSearch] = useState<{
    key: string;
    value: string;
  } | null>(null);
  const [secretaryView, setSecretaryView] = useState(isSecretary ? initialView : "self");
  const [pagination, setPagination] = React.useState({
    pageIndex: urlPage - 1,
    pageSize: 10,
  });

  useEffect(() => {
    if (!isSecretary && secretaryView === "parent") {
      setSecretaryView("self");
    }
  }, [isSecretary, secretaryView]);
  const isSelf = secretaryView === "self";
  const syncViewParam = useCallback((params: URLSearchParams) => {
    if (secretaryView === "parent") {
      params.set("view", "parent");
    } else {
      params.delete("view");
    }
    return params;
  }, [secretaryView]);
  const activeFilterStore = isSelf ? selfFilters : parentFilters;

  const filterFields = useMemo<CombinedFilterField[]>(
    () => [
      {
        key: "sendingPosition",
        label: t("userIncoming.Department"),
        type: "text",
      },
      { key: "subject", label: t("userIncoming.Subject"), type: "text" },
      {
        key: "referenceNumber",
        label: t("viewDetail.referenceNumber"),
        type: "text",
      },
      {
        key: "dispatchedDate",
        label: t("userIncoming.Date"),
        type: "dateRange",
        fromKey: "fromDispatchedDate",
        toKey: "toDispatchedDate",
      },
    ],
    [],
  );

  useEffect(() => {
    setSearchParamsUrl(
      (prev) => syncViewParam(new URLSearchParams(prev)),
      { replace: true },
    );
  }, [secretaryView, setSearchParamsUrl, syncViewParam]);
  // Add this effect
  React.useEffect(() => {
    setLiveSearch(null);
  }, [secretaryView]);
  React.useEffect(() => {
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
    setSearchParamsUrl(
      (prev) => {
        const params = new URLSearchParams(prev);
        params.set("page", "1");
        return syncViewParam(params);
      },
      { replace: true },
    );
  }, [
    activeFilterStore.filters,
    statusFilter,
    setSearchParamsUrl,
    syncViewParam,
  ]);

  React.useEffect(() => {
    setPagination((prev) =>
      prev.pageIndex === urlPage - 1
        ? prev
        : { ...prev, pageIndex: urlPage - 1 },
    );
  }, [urlPage]);

  const mapStatusToHasSeen = (status: string): boolean | undefined => {
    if (status === "seen") return true;
    return undefined;
  };
  const handleLiveSearch = React.useCallback((key: string, value: string) => {
    if (!key || !value) {
      setLiveSearch(null);
      return;
    }
    setLiveSearch({ key, value });
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  }, []);
  const baseParams = useMemo(
    () => ({
      skip: pagination.pageIndex * pagination.pageSize,
      take: pagination.pageSize,
      orderBy: "record.dispatchedDate:DESC,record.createdAt:DESC",
      hasSeen: mapStatusToHasSeen(statusFilter),
      ...activeFilterStore.filters,
      ...(liveSearch ? { [liveSearch.key]: liveSearch.value } : {}),
      fetchParent: isSecretary,
    }),
    [
      pagination.pageIndex,
      pagination.pageSize,
      statusFilter,
      activeFilterStore.filters,
      liveSearch,
      isSecretary,
    ],
  );

  const statusOptions = [
    { value: "", label: t("statusBar.All") },
    { value: "draft", label: t("statusBar.InProgress") },
    { value: "seen", label: t("statusBar.seen") },
  ];
  const {
    ccRecords,
    isLoading,
    isError,
    error,
    ccCount,
    refetch,
    ccParent,
    ccParentCount,
    refetchParent,
    isErrorParent,
    errorParent,
    isLoadingParent,
  } = useCCIncomingRecords(baseParams);

  const { canAssignRecord: canAssignCC } = useCanAssignRecord();

  let Error, loading, listError;
  if (isSelf) {
    Error = isError;
    loading = isLoading;
    listError = error;
  } else {
    Error = isErrorParent;
    loading = isLoadingParent;
    listError = errorParent;
  }

  const { isBlocked, isReadOnly } = useDelegationAccess(listError);

  const safeTotalCount = Math.max(
    isSelf ? ccCount || 0 : ccParentCount || 0,
    1,
  );

  useEffect(() => {
    const radioElementCC = document.getElementById(
      "ccradio",
    ) as HTMLInputElement;
    if (radioElementCC) {
      radioElementCC.checked = true;
    }
  }, []);

  const totalPages = Math.ceil(safeTotalCount / pagination.pageSize);

  React.useEffect(() => {
    if (safeTotalCount === 1) return;

    let newPage = pagination.pageIndex + 1;

    if (newPage > totalPages) {
      newPage = 1;
      setPagination((prev) => ({ ...prev, pageIndex: 0 }));
    }

    setSearchParamsUrl((prev) => {
      const params = new URLSearchParams(prev);
      params.set("page", newPage.toString());
      return syncViewParam(params);
    });
  }, [
    totalPages,
    safeTotalCount,
    pagination.pageIndex,
    setSearchParamsUrl,
    syncViewParam,
  ]);

  return isBlocked ? (
    <DelegationView />
  ) : (
    <div className="flex flex-col gap-2">
      {isReadOnly && <ReadOnlyBanner />}
      <div className="mt-4 flex w-full min-w-0 flex-col gap-4">
        <h4 className="text-xl font-medium text-gray-900 dark:text-gray-100">
          {t("userIncoming.Letters")}
          <span className="ml-2 inline-flex items-center justify-center rounded-full bg-primary/10 px-2.5 py-0.5 text-sm font-semibold text-primary dark:bg-primary/20 dark:text-primary-foreground">
            {isSelf ? (ccCount ?? 0) : (ccParentCount ?? 0)}
          </span>
        </h4>
        <CombinedFilterBar
          fields={filterFields}
          filters={activeFilterStore.filters}
          setFilter={activeFilterStore.setFilter}
          setFilters={activeFilterStore.setFilters}
          removeFilter={activeFilterStore.removeFilter}
          removeFilters={activeFilterStore.removeFilters}
          onFilterChange={() =>
            setPagination((prev) => ({ ...prev, pageIndex: 0 }))
          }
          onLiveSearch={handleLiveSearch}
          className="w-full min-w-0"
        />
      </div>

      <HeaderSection />
      {secretaryList(isSecretary, secretaryView, setSecretaryView, "SEC")}

      <div className="flex flex-wrap gap-2">
        {statusOptions.map((option) => (
          <Button
            key={option.value}
            variant={statusFilter === option.value ? "linkActive" : "link"}
            onClick={() => setStatusFilter(option.value)}
            className="rounded-md text-sm sm:text-base">
            {option.label}
          </Button>
        ))}
      </div>

      {loading && (
        <div className="w-full h-full">
          <Loader />
        </div>
      )}
      {Error && <p>{t("userIncoming.Error loading records.")}</p>}

      {!loading && !Error && (
        <DataTable
          tableName="CC Incoming Records"
          columns={CCIncomingRecordsColumns(
            isSelf ? refetch : refetchParent ? refetchParent : () => {},
            localizedName as (name?: { am?: string; en?: string }) => string,
            isSecretary,
            isSelf,
            pagination.pageIndex + 1,
            false,
            canAssignCC,
            "cc",
          )}
          data={isSelf ? ccRecords : ccParent ? ccParent : []}
          toolBarPosition="right"
          totalCount={safeTotalCount}
          pagination={pagination}
          setPagination={setPagination}
          refresh={isSelf ? refetch : refetchParent}
        />
      )}
    </div>
  );
};

export default CCIncomingRecords;
