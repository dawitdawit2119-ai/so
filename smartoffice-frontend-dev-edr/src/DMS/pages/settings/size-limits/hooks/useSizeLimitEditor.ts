import { useErrorHandler } from "@/shared/hooks/useErrorHandler";
/* eslint-disable @typescript-eslint/no-explicit-any */
("use client");

import * as React from "react";
import { toast } from "sonner";

import type {
  AnySizeLimit,
  ResolvedSizeLimitContext,
  SizeLimitScope,
} from "../utils/size-limit-types";

import {
  createOrganizationSizeLimit,
  updateOrganizationSizeLimit,
  deleteOrganizationSizeLimit,
  createUnitSizeLimit,
  updateUnitSizeLimit,
  deleteUnitSizeLimit,
  createPositionSizeLimit,
  updatePositionSizeLimit,
  deletePositionSizeLimit,
  createEmployeePositionSizeLimit,
  updateEmployeePositionSizeLimit,
  deleteEmployeePositionSizeLimit,
  createUserSizeLimit,
  updateUserSizeLimit,
  deleteUserSizeLimit,
} from "@/DMS/api/size-limits.api";
import { useTranslation } from "react-i18next";

function subjectFromRowOrContext(
  type: SizeLimitScope,
  row: AnySizeLimit | null | undefined,
  ctx: ResolvedSizeLimitContext,
) {
  if (type === "org") {
    const organizationId =
      (row as any)?.organizationId ?? ctx.organizationId ?? null;
    return organizationId ? { organizationId } : null;
  }
  if (type === "unit") {
    const unitId = (row as any)?.unitId ?? ctx.unitId ?? null;
    return unitId ? { unitId } : null;
  }
  if (type === "position") {
    const positionId = (row as any)?.positionId ?? ctx.positionId ?? null;
    return positionId ? { positionId } : null;
  }
  if (type === "employeePosition") {
    const employeePositionId =
      (row as any)?.employeePositionId ?? ctx.employeePositionId ?? null;
    return employeePositionId ? { employeePositionId } : null;
  }
  if (type === "user") {
    const userId = (row as any)?.userId ?? ctx.userId ?? null;
    return userId ? { userId } : null;
  }
  return null;
}

export function useSizeLimitEditor({
  scope,
  resolvedContext,
  onAfterMutation,
}: {
  scope: SizeLimitScope;
  resolvedContext: ResolvedSizeLimitContext;
  onAfterMutation?: () => Promise<void> | void;
}) {
  const [editorOpen, setEditorOpen] = React.useState(false);
  const [mode, setMode] = React.useState<"create" | "edit">("create");
  const [row, setRow] = React.useState<AnySizeLimit | null>(null);
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);
  const [saving, setSaving] = React.useState(false);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);

  const openCreate = React.useCallback(() => {
    setMode("create");
    setRow(null);
    setEditorOpen(true);
  }, []);

  const openEdit = React.useCallback((r: AnySizeLimit) => {
    setMode("edit");
    setRow(r);
    setEditorOpen(true);
  }, []);

  const closeEditor = React.useCallback(() => {
    setEditorOpen(false);
  }, []);

  const onSave = React.useCallback(
    async (payload: {
      type: SizeLimitScope;
      id?: string;
      storageLimitBytes: number;
      storageUsedBytes: number;
      maxFileUploadBytes?: number;
    }) => {
      const type = payload.type;

      if (type === "maxFile") {
        toast.error("Max file size is not wired to backend yet.");
        return;
      }

      const subject = subjectFromRowOrContext(type, row, resolvedContext);
      if (!subject) {
        toast.error(
          "Missing subject id for this type (not resolved internally).",
        );
        return;
      }

      try {
        setSaving(true);
        toast.loading("Saving…", { id: "sl-save" });

        if (mode === "create") {
          const createBase = {
            ...subject,
            storageLimitBytes: payload.storageLimitBytes,
            storageUsedBytes: payload.storageUsedBytes,
            ...(type === "unit" && payload.maxFileUploadBytes !== undefined
              ? { maxFileUploadBytes: payload.maxFileUploadBytes }
              : {}),
          };

          if (type === "org")
            await createOrganizationSizeLimit(createBase as any);
          else if (type === "unit")
            await createUnitSizeLimit(createBase as any);
          else if (type === "position")
            await createPositionSizeLimit(createBase as any);
          else if (type === "employeePosition")
            await createEmployeePositionSizeLimit(createBase as any);
          else if (type === "user")
            await createUserSizeLimit(createBase as any);

          toast.success("Created", { id: "sl-save" });
        } else {
          const id = payload.id || String((row as any)?.id || "");
          if (!id) throw new Error("Missing id");

          const updateBody = {
            ...subject,
            storageLimitBytes: payload.storageLimitBytes,
            storageUsedBytes: payload.storageUsedBytes,
            ...(type === "unit" && payload.maxFileUploadBytes !== undefined
              ? { maxFileUploadBytes: payload.maxFileUploadBytes }
              : {}),
          };

          if (type === "org")
            await updateOrganizationSizeLimit(id, updateBody as any);
          else if (type === "unit")
            await updateUnitSizeLimit(id, updateBody as any);
          else if (type === "position")
            await updatePositionSizeLimit(id, updateBody as any);
          else if (type === "employeePosition")
            await updateEmployeePositionSizeLimit(id, updateBody as any);
          else if (type === "user")
            await updateUserSizeLimit(id, updateBody as any);

          toast.success("Updated", { id: "sl-save" });
        }

        setEditorOpen(false);
        if (onAfterMutation) await onAfterMutation();
      } catch (e: any) {
        handleError(e);
      } finally {
        setSaving(false);
      }
    },
    [mode, row, resolvedContext, onAfterMutation],
  );

  const onDelete = React.useCallback(
    async (r: AnySizeLimit) => {
      const id = String((r as any)?.id || "");
      if (!id) return;

      const type: SizeLimitScope = (r as any)?.organizationId
        ? "org"
        : (r as any)?.unitId
          ? "unit"
          : (r as any)?.positionId
            ? "position"
            : (r as any)?.employeePositionId
              ? "employeePosition"
              : (r as any)?.userId
                ? "user"
                : scope;

      try {
        setDeletingId(id);
        toast.loading("Deleting…", { id: "sl-del" });

        if (type === "org") await deleteOrganizationSizeLimit(id);
        else if (type === "unit") await deleteUnitSizeLimit(id);
        else if (type === "position") await deletePositionSizeLimit(id);
        else if (type === "employeePosition")
          await deleteEmployeePositionSizeLimit(id);
        else if (type === "user") await deleteUserSizeLimit(id);

        toast.success("Deleted", { id: "sl-del" });
        if (onAfterMutation) await onAfterMutation();
      } catch (e: any) {
        handleError(e);
      } finally {
        setDeletingId(null);
      }
    },
    [scope, onAfterMutation],
  );

  return {
    editorOpen,
    mode,
    row,
    openCreate,
    openEdit,
    closeEditor,
    saving,
    deletingId,
    onSave,
    onDelete,
  };
}
