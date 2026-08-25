import { useMemo, useState, useEffect, useCallback } from "react";
import { Button } from "@/shared/common/ui/button";

import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";

import MyApprovalsTable from "./MyApprovalsTable";
import TasksTable from "./TasksTable";
import { useCombinedFilters } from "@/shared/hooks/useCombinedFilters";
import {
  CombinedFilterBar,
  CombinedFilterField,
} from "@/shared/components/filters/CombinedFilterBar";
import { FilterParams } from "@/shared/utils/filterParams";
import { useAuthUser } from "@/shared/hooks/useAuthUser";
import { useUserDetail } from "@/record-management/components/hooks/useUserDetail";
import { MeDto } from "@/shared/dto/user/meDto";
import secretaryList from "@/record-management/common/secretaryViewList";

const approvalStatuses = [
  "approve",
  "reject",
  "send_back",
  "send_to_ro",
] as const;
type ApprovalStatus =
  | (typeof approvalStatuses)[number]
  | "active"
  | "under_review"
  | "all";

export default function ApproveRecords({
  pageTitle,
}: {
  pageTitle?: string;
} = {}) {
  const { t } = useTranslation();
  const [searchParamsUrl, setSearchParamsUrl] = useSearchParams();
  const { userDetails } = useAuthUser();
  const { permissionKeys } = useUserDetail(userDetails as MeDto);
  const isSecretary = permissionKeys.includes("can:viewParentPositionRecord");
  const initialView = searchParamsUrl.get("view") || "self";
  const [secretaryView, setSecretaryView] = useState<"self" | "parent">(
    (initialView as "self" | "parent") || "self",
  );
  const isParentView = isSecretary && secretaryView === "parent";

  useEffect(() => {
    if (!isSecretary && secretaryView === "parent") {
      setSecretaryView("self");
    }
  }, [isSecretary, secretaryView]);

  const syncViewParam = useCallback(
    (params: URLSearchParams) => {
      if (secretaryView === "parent") {
        params.set("view", "parent");
      } else {
        params.delete("view");
      }
      return params;
    },
    [secretaryView],
  );

  useEffect(() => {
    setSearchParamsUrl((prev) => syncViewParam(new URLSearchParams(prev)), {
      replace: true,
    });
  }, [secretaryView, setSearchParamsUrl, syncViewParam]);

  const [statusFilter, setStatusFilter] = useState<ApprovalStatus>("active");
  const combinedFilters = useCombinedFilters<FilterParams>();
  const [liveSearch, setLiveSearch] = useState<{
    key: string;
    value: string;
  } | null>(null); // ← add

  const handleLiveSearch = (key: string, value: string) => {
    if (!key || !value) {
      setLiveSearch(null);
      return;
    }
    setLiveSearch({ key, value });
  };

  const filterFields = useMemo<CombinedFilterField[]>(
    () => [
      {
        key: "receiverEmployee",
        label: t("ApprovalPage.receiverEmployee"),
        type: "text",
      },
      {
        key: "receiverPosition",
        label: t("ApprovalPage.receiverPosition"),
        type: "text",
      },
      { key: "subject", label: t("ApprovalPage.Subject"), type: "text" },
      { key: "letterName", label: t("ApprovalPage.LetterName"), type: "text" },
      {
        key: "sendingPosition",
        label: t("ApprovalPage.SendingDepartment"),
        type: "text",
      },
      {
        key: "createdAt",
        label: t("ApprovalPage.Date"),
        type: "dateRange",
        fromKey: "fromCreatedAt",
        toKey: "toCreatedAt",
      },
    ],
    [t],
  );

  const allStatusOptions = [
    { value: "all", label: t("ApprovalPage.All") },
    { value: "active", label: t("statusBar.InProgress") },
    { value: "under_review", label: t("statusBar.Under Review") },
    { value: "send_to_ro", label: t("statusBar.Approved") },
    { value: "approve", label: t("statusBar.Accepted") },
    { value: "send_back", label: t("statusBar.Adjustment") },
    { value: "reject", label: t("statusBar.Rejected") },
  ];

  const statusOptions = isParentView
    ? allStatusOptions.filter((opt) => opt.value === "active")
    : allStatusOptions;

  const isMyApprovalsMode =
    approvalStatuses.includes(statusFilter as any) || statusFilter === "all";
  const isUnderReviewMode = statusFilter === "under_review";

  // Blocking and the read-only banner are owned by the table that runs the
  // list query, so a delegator the backend still serves keeps reading here.
  return (
    <div className="flex flex-col gap-2 bg-background text-foreground pt-10">
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4 w-full">
        <h4 className="text-xl font-medium text-gray-900 dark:text-gray-100">
          {pageTitle ?? t("ApprovalPage.Letters")}
        </h4>

        <CombinedFilterBar
          fields={filterFields}
          filters={combinedFilters.filters}
          setFilter={combinedFilters.setFilter}
          setFilters={combinedFilters.setFilters}
          removeFilter={combinedFilters.removeFilter}
          removeFilters={combinedFilters.removeFilters}
          onLiveSearch={handleLiveSearch}
        />
      </div>

      {secretaryList(isSecretary, secretaryView, setSecretaryView, "SEC")}

      <div className="flex flex-wrap gap-2">
        {statusOptions.map(({ value, label }) => (
          <Button
            key={value}
            variant={statusFilter === value ? "linkActive" : "link"}
            onClick={() => setStatusFilter(value as ApprovalStatus)}
            className="rounded-md text-sm sm:text-base">
            {label}
          </Button>
        ))}
      </div>

      {isMyApprovalsMode ? (
        <MyApprovalsTable
          status={
            statusFilter as
              | "approve"
              | "reject"
              | "send_back"
              | "send_to_ro"
              | "active"
              | "all"
          }
          filters={combinedFilters.filters}
          liveSearch={liveSearch}
          isParentView={isParentView}
        />
      ) : (
        <TasksTable
          filters={combinedFilters.filters}
          onReview={isUnderReviewMode}
          liveSearch={liveSearch}
          isParentView={isParentView}
        />
      )}
    </div>
  );
}
