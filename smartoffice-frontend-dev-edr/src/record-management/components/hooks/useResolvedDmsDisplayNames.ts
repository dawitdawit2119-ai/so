import { useMemo } from "react";
import { useQueries } from "@tanstack/react-query";
import { getDocument } from "@/DMS/api/dms.api";
import {
  extractDmsDocumentId,
  resolveDmsDocumentDisplayName,
} from "@/record-management/components/userRecords/common/requestFormUtils";

/**
 * Resolve DMS display titles for attachments / overlay docs during RMS process
 * views (approve / check / fill budget). After stamping, recordAttachments often
 * only keep fileInfo.originalname (template file name); fetch the live DMS name.
 */
export const useResolvedDmsDisplayNames = (
  docs: any[] | undefined | null,
  language?: string,
): Map<string, string> => {
  const items = docs ?? [];

  const idByKey = useMemo(() => {
    const map = new Map<string, string>();
    items.forEach((doc, index) => {
      const dmsId = extractDmsDocumentId(doc);
      if (!dmsId) return;
      const key = String(
        doc?.id || doc?.itemId || doc?.documentId || dmsId || index,
      );
      map.set(key, dmsId);
    });
    return map;
  }, [items]);

  const uniqueIds = useMemo(
    () => Array.from(new Set(Array.from(idByKey.values()))),
    [idByKey],
  );

  const queries = useQueries({
    queries: uniqueIds.map((id) => ({
      queryKey: ["dmsDocumentName", id],
      queryFn: () => getDocument(id),
      staleTime: 5 * 60 * 1000,
      retry: false,
    })),
  });

  return useMemo(() => {
    const nameByDmsId = new Map<string, string>();
    uniqueIds.forEach((id, i) => {
      const data = queries[i]?.data;
      if (!data) return;
      const title = resolveDmsDocumentDisplayName(data, language);
      if (title && title !== "document") nameByDmsId.set(id, title);
    });

    const result = new Map<string, string>();
    items.forEach((doc, index) => {
      const key = String(
        doc?.id || doc?.itemId || doc?.documentId || index,
      );
      const dmsId = idByKey.get(key) || extractDmsDocumentId(doc);
      const fromDms = dmsId ? nameByDmsId.get(dmsId) : undefined;
      result.set(
        key,
        fromDms || resolveDmsDocumentDisplayName(doc, language),
      );
    });
    return result;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- use query data snapshots, not the queries array identity
  }, [
    items,
    idByKey,
    uniqueIds,
    language,
    // Recompute when any fetched document payload arrives
    queries.map((q) => q.dataUpdatedAt).join(","),
  ]);
};
