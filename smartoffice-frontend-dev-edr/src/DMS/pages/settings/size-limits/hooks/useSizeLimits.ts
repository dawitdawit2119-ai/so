import { useErrorHandler } from "@/shared/hooks/useErrorHandler";
/* eslint-disable @typescript-eslint/no-explicit-any */
("use client");

import * as React from "react";
import { toast } from "sonner";

import type {
  AnySizeLimit,
  ResolvedSizeLimitContext,
  SizeLimitsFilters,
  SizeLimitScope,
} from "../utils/size-limit-types";

import { useResolvedSubjectId } from "./useResolvedSubjectId";

import type {
  Paginated,
  ApiOrganizationSizeLimit,
  ApiUnitSizeLimit,
  ApiPositionSizeLimit,
  ApiEmployeePositionSizeLimit,
  ApiUserSizeLimit,
  PaginationQuery,
} from "@/DMS/api/size-limits.api";

import {
  listOrganizationSizeLimits,
  listUnitSizeLimits,
  listPositionSizeLimits,
  listEmployeePositionSizeLimits,
  listUserSizeLimits,
} from "@/DMS/api/size-limits.api";
import { useTranslation } from "react-i18next";

type AnyApiSizeLimit =
  | ApiOrganizationSizeLimit
  | ApiUnitSizeLimit
  | ApiPositionSizeLimit
  | ApiEmployeePositionSizeLimit
  | ApiUserSizeLimit;

function toNumber0(v: any) {
  const n = Number(v ?? 0);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

function normalizeApiToRow(
  scope: SizeLimitScope,
  api: AnyApiSizeLimit,
): AnySizeLimit | null {
  const id = String((api as any)?.id ?? "").trim();
  if (!id) return null;

  const base = {
    id,
    storageLimitBytes: toNumber0((api as any)?.storageLimitBytes),
    storageUsedBytes: toNumber0((api as any)?.storageUsedBytes),
    updatedAt: (api as any)?.updatedAt ?? null,
    createdAt: (api as any)?.createdAt ?? null,
  };

  if (scope === "org") {
    const organizationId = String((api as any)?.organizationId ?? "").trim();
    if (!organizationId) return null;
    return { ...base, organizationId };
  }

  if (scope === "unit") {
    const unitId = String((api as any)?.unitId ?? "").trim();
    if (!unitId) return null;
    return {
      ...base,
      unitId,
      maxFileUploadBytes: toNumber0((api as any)?.maxFileUploadBytes),
    };
  }

  if (scope === "position") {
    const positionId = String((api as any)?.positionId ?? "").trim();
    if (!positionId) return null;
    return { ...base, positionId };
  }

  if (scope === "employeePosition") {
    const employeePositionId = String(
      (api as any)?.employeePositionId ?? "",
    ).trim();
    if (!employeePositionId) return null;
    return { ...base, employeePositionId };
  }

  if (scope === "user") {
    const userId = String((api as any)?.userId ?? "").trim();
    if (!userId) return null;
    return { ...base, userId };
  }

  return null;
}

export function useSizeLimits({
  scope,
  filters,
  page,
  limit,
}: {
  scope: SizeLimitScope;
  filters: SizeLimitsFilters;
  page: number;
  limit: number;
}) {
  const {
    context: resolvedContext,
    canQuery,
    hint,
  } = useResolvedSubjectId(scope);

  const [items, setItems] = React.useState<AnySizeLimit[]>([]);
  const [total, setTotal] = React.useState(0);
  const [loading, setLoading] = React.useState(false);
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);
  const query = React.useMemo((): PaginationQuery => {
    return {
      page,
      limit,
      q: (filters?.query || "").trim() || undefined,
    };
  }, [page, limit, filters?.query]);

  const load = React.useCallback(async () => {
    if (scope === "maxFile") {
      setItems([]);
      setTotal(0);
      return;
    }

    if (!canQuery) {
      setItems([]);
      setTotal(0);
      return;
    }

    try {
      setLoading(true);

      let res: Paginated<AnyApiSizeLimit> | null = null;

      if (scope === "org") {
        const id = resolvedContext.organizationId;
        if (!id) throw new Error("Missing organizationId");
        res = (await listOrganizationSizeLimits(
          id,
          query,
        )) as Paginated<ApiOrganizationSizeLimit>;
      } else if (scope === "unit") {
        const id = resolvedContext.unitId;
        if (!id) throw new Error("Missing unitId");
        res = (await listUnitSizeLimits(
          id,
          query,
        )) as Paginated<ApiUnitSizeLimit>;
      } else if (scope === "position") {
        const id = resolvedContext.positionId;
        if (!id) throw new Error("Missing positionId");
        res = (await listPositionSizeLimits(
          id,
          query,
        )) as Paginated<ApiPositionSizeLimit>;
      } else if (scope === "employeePosition") {
        const id = resolvedContext.employeePositionId;
        if (!id) throw new Error("Missing employeePositionId");
        res = (await listEmployeePositionSizeLimits(
          id,
          query,
        )) as Paginated<ApiEmployeePositionSizeLimit>;
      } else if (scope === "user") {
        const id = resolvedContext.userId;
        if (!id) throw new Error("Missing userId");
        res = (await listUserSizeLimits(
          id,
          query,
        )) as Paginated<ApiUserSizeLimit>;
      }

      const raw = Array.isArray(res?.items) ? res!.items : [];
      const normalized: AnySizeLimit[] = [];

      for (const r of raw) {
        const row = normalizeApiToRow(scope, r as AnyApiSizeLimit);
        if (row) normalized.push(row);
      }

      setItems(normalized);
      setTotal(Number(res?.count ?? normalized.length));
    } catch (e: any) {
      handleError(e);
      setItems([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [scope, canQuery, resolvedContext, query]);

  React.useEffect(() => {
    load();
  }, [load]);

  const refresh = React.useCallback(async () => {
    await load();
  }, [load]);

  return {
    items,
    total,
    loading,
    refresh,
    resolvedContext: resolvedContext as ResolvedSizeLimitContext,
    canQuery,
    hint,
  };
}
