import { useErrorHandler } from "@/shared/hooks/useErrorHandler";
/* eslint-disable @typescript-eslint/no-explicit-any */
("use client");

import * as React from "react";
import { toast } from "sonner";

import type {
  AnyLimitRow,
  PickerEntity,
  QuickFilters,
  SizeLimitType,
} from "./types";
import { sizeLimitsAdapter, gbToBytes, bytesToGb } from "./size-limits-adapter";
import { useTranslation } from "react-i18next";

async function fakeSearch(
  kind: SizeLimitType,
  query: string,
): Promise<PickerEntity[]> {
  await new Promise((r) => setTimeout(r, 180));
  const q = query.trim();
  if (!q) return [];
  return Array.from({ length: 6 }).map((_, i) => ({
    id: `${kind}-${q}-${i + 1}`,
    name: `${kind.toUpperCase()} • ${q} ${i + 1}`,
    subtitle: "Internal picker result",
  }));
}

function clampNonNeg(n: number) {
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

export function useSizeLimitsController() {
  const [type, setType] = React.useState<SizeLimitType>("org");
  const [entity, setEntity] = React.useState<PickerEntity | null>(null);

  const [quick, setQuick] = React.useState<QuickFilters>({
    overLimitOnly: false,
    hasLimitOnly: false,
  });

  const [loading, setLoading] = React.useState(false);
  const [items, setItems] = React.useState<AnyLimitRow[]>([]);
  const [total, setTotal] = React.useState(0);
  const [page, setPage] = React.useState(1);
  const [limit, setLimit] = React.useState(12);

  const [editorOpen, setEditorOpen] = React.useState(false);
  const [editorMode, setEditorMode] = React.useState<"create" | "edit">(
    "create",
  );
  const [saving, setSaving] = React.useState(false);
  const [editRow, setEditRow] = React.useState<any | null>(null);
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [deleteRow, setDeleteRow] = React.useState<AnyLimitRow | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  const adapter = React.useMemo(() => sizeLimitsAdapter(type), [type]);

  const entitySearch = React.useCallback(
    async (q: string) => {
      return fakeSearch(type, q);
    },
    [type],
  );

  const applyClientFilters = React.useCallback(
    (rows: AnyLimitRow[]) => {
      let out = rows.slice();

      if (quick.hasLimitOnly) {
        out = out.filter((r) => Number(r.storageLimitBytes ?? 0) > 0);
      }

      if (quick.overLimitOnly) {
        out = out.filter((r) => {
          const used = Number(r.storageUsedBytes ?? 0);
          const lim = Number(r.storageLimitBytes ?? 0);
          return lim > 0 && used > lim;
        });
      }

      return out;
    },
    [quick.hasLimitOnly, quick.overLimitOnly],
  );

  const load = React.useCallback(async () => {
    if (!entity?.id) {
      setItems([]);
      setTotal(0);
      return;
    }

    try {
      setLoading(true);
      const res = await adapter.list(entity.id, { page, limit });
      const list = Array.isArray(res?.items) ? res.items : [];

      const mapped: AnyLimitRow[] = list.map((r: any) => ({
        id: String(r.id),
        storageLimitBytes: r.storageLimitBytes ?? 0,
        storageUsedBytes: r.storageUsedBytes ?? 0,
        updatedAt: r.updatedAt,
      }));

      const filtered = applyClientFilters(mapped);
      setItems(filtered);
      setTotal(Number(res?.count ?? filtered.length));
    } catch (e: any) {
      handleError(e);
      setItems([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [adapter, entity?.id, page, limit, applyClientFilters]);

  React.useEffect(() => {
    load();
  }, [load]);

  React.useEffect(() => {
    setEntity(null);
    setItems([]);
    setTotal(0);
    setPage(1);
    setLimit(12);
    setEditorOpen(false);
    setEditorMode("create");
    setEditRow(null);

    setDeleteOpen(false);
    setDeleteRow(null);
    setDeleting(false);
  }, [type]);

  const refresh = React.useCallback(async () => {
    await load();
  }, [load]);

  const openCreate = React.useCallback(() => {
    setEditorMode("create");
    setEditRow(null);
    setEditorOpen(true);
  }, []);

  const openEdit = React.useCallback((row: AnyLimitRow) => {
    setEditorMode("edit");
    setEditRow(row);
    setEditorOpen(true);
  }, []);

  const closeEditor = React.useCallback(() => {
    setEditorOpen(false);
    setEditorMode("create");
    setEditRow(null);
  }, []);

  const save = React.useCallback(
    async (input: {
      type: SizeLimitType;
      entity: PickerEntity;
      limitGb: number;
      usedGb: number;
    }) => {
      const cfg = sizeLimitsAdapter(input.type);

      const sid = input.entity?.id;
      if (!sid) {
        toast.error("Select an entity first");
        return;
      }

      const limitGB = clampNonNeg(input.limitGb);
      const usedGB = clampNonNeg(input.usedGb);

      const payloadBase = {
        storageLimitBytes: gbToBytes(limitGB),
        storageUsedBytes: gbToBytes(usedGB),
      };

      try {
        setSaving(true);
        toast.loading("Saving…", { id: "sl-save" });

        if (editorMode === "create") {
          const createPayload = {
            ...payloadBase,
            [cfg.subjectField]: sid,
          };
          await cfg.create(createPayload);
          toast.success("Created", { id: "sl-save" });
        } else {
          if (!editRow?.id) throw new Error("Missing id");
          const updatePayload = {
            ...payloadBase,
            [cfg.subjectField]: sid,
          };

          await cfg.update(String(editRow.id), updatePayload as any);
          toast.success("Updated", { id: "sl-save" });
        }

        closeEditor();
        await load();
      } catch (e: any) {
        handleError(e);
      } finally {
        setSaving(false);
      }
    },
    [editorMode, editRow?.id, closeEditor, load],
  );

  const remove = React.useCallback(async (row: AnyLimitRow) => {
    setDeleteRow(row);
    setDeleteOpen(true);
  }, []);

  const closeDelete = React.useCallback(() => {
    if (deleting) return;
    setDeleteOpen(false);
    setDeleteRow(null);
  }, [deleting]);

  const confirmDelete = React.useCallback(async () => {
    if (!deleteRow?.id) return;

    try {
      setDeleting(true);
      toast.loading("Deleting…", { id: "sl-del" });
      await adapter.del(String(deleteRow.id));
      toast.success("Deleted", { id: "sl-del" });
      setDeleteOpen(false);
      setDeleteRow(null);
      await load();
    } catch (e: any) {
      handleError(e);
    } finally {
      setDeleting(false);
    }
  }, [adapter, deleteRow?.id, load]);

  return {
    type,
    setType,
    entity,
    setEntity,
    quick,
    setQuick,

    loading,
    items,
    total,
    page,
    limit,
    setPage,
    setLimit,
    refresh,

    editorOpen,
    editorMode,
    saving,
    openCreate,
    openEdit,
    closeEditor,
    save,
    remove,

    editRow,

    deleteOpen,
    deleteRow,
    deleting,
    closeDelete,
    confirmDelete,

    entitySearch,
    bytesToGb,
  };
}
