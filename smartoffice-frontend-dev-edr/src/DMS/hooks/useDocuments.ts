/* eslint-disable @typescript-eslint/no-explicit-any */
import * as React from "react";
import { useTranslation } from "react-i18next";
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";
import { getMyDocumentsWithFilters } from "@/DMS/api/dashboard.api";
import type { DocumentType } from "../lib/types";

export function useDocuments(params: {
  documentType: DocumentType;
  search: string;
  orderBy: string;
  skip: number;
  take: number;
}) {
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);
  const { documentType, search, orderBy, skip, take } = params;

  const [loading, setLoading] = React.useState(false);
  const [refreshing, setRefreshing] = React.useState(false);
  const [files, setFiles] = React.useState<any[]>([]);
  const [total, setTotal] = React.useState(0);

  const load = React.useCallback(
    async (forceRefresh = false) => {
      if (forceRefresh) setRefreshing(true);
      else setLoading(true);

      try {
        const p: Record<string, any> = { skip, take };
        if (documentType && documentType !== "all")
          p.documentType = documentType;

        if (search?.trim()) {
          p.name = search.trim();
          p.description = search.trim();
        }

        if (orderBy) {
          p.orderBy = orderBy;
        }
        const response = await getMyDocumentsWithFilters(p);

        const items =
          (response?.items &&
            Array.isArray(response.items) &&
            response.items) ||
          (response?.data && Array.isArray(response.data) && response.data) ||
          (Array.isArray(response) ? response : []);

        const totalCount =
          typeof response?.total === "number"
            ? response.total
            : typeof response?.pagination?.total === "number"
              ? response.pagination.total
              : typeof response?.meta?.total === "number"
                ? response.meta.total
                : typeof response?.count === "number"
                  ? response.count
                  : items.length;

        setFiles(items);
        setTotal(totalCount);
      } catch (error: any) {
        console.error("Failed to load files:", error);
        handleError(error);
        setFiles([]);
        setTotal(0);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [documentType, search, orderBy, skip, take, handleError],
  );

  React.useEffect(() => {
    load(false);
  }, [load]);

  const refresh = React.useCallback(() => load(true), [load]);

  return { loading, refreshing, files, total, refresh, reload: load };
}
