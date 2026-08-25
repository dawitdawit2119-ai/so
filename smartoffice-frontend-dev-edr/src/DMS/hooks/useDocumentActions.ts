/* eslint-disable @typescript-eslint/no-explicit-any */
import * as React from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";
import { toast } from "sonner";

import type { DmsFile, DmsFolder, DmsId } from "../types/dms";
import {
  createDocument,
  softDeleteDocument,
  getDocument,
  listDocumentVersions,
  createDocumentVersion,
  pickDownloadUrl,
} from "../api/dms.api";

type Options = {
  onChanged?: () => void;
};

function docTypeFromFilename(name: string): "word" | "sheet" | "slide" | "pdf" {
  const ext = name.split(".").pop()?.toLowerCase();
  if (ext === "xlsx" || ext === "xls") return "sheet";
  if (ext === "pptx" || ext === "ppt") return "slide";
  if (ext === "pdf") return "pdf";
  return "word";
}

function slugify(s: string) {
  return s.trim().toLowerCase().replace(/\s+/g, "-");
}

export function useDocumentActions(opts?: Options) {
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);
  const navigate = useNavigate();

  const [detailsOpen, setDetailsOpen] = React.useState(false);
  const [renameOpen, setRenameOpen] = React.useState(false);
  const [moveOpen, setMoveOpen] = React.useState(false);
  const [shareOpen, setShareOpen] = React.useState(false);
  const [uploadOpen, setUploadOpen] = React.useState(false);
  const [versionsOpen, setVersionsOpen] = React.useState(false);

  const [selected, setSelected] = React.useState<DmsFolder | DmsFile | null>(
    null
  );

  const openFor = React.useCallback((entity: DmsFolder | DmsFile) => {
    setSelected(entity);
  }, []);

  const onChanged = opts?.onChanged;

  const actions = React.useMemo(() => {
    return {
      openEditor(file: DmsFile) {
        navigate(`/dms/editor/${encodeURIComponent(file.id)}`);
      },

      preview(file: DmsFile) {
        navigate(`/dms/editor/${encodeURIComponent(file.id)}?mode=view`);
      },

      createFolder() {
        toast.message("Folders need an API endpoint", {
          description: "Swagger doesn't show folder endpoints yet.",
        });
      },

      async createDoc(folderId?: string | null) {
        console.log("Creating doc in folder:", folderId);

        const name = window.prompt("Document name", "Untitled.docx");
        if (!name?.trim()) return;

        try {
          const title = name.trim();
          const documentType = docTypeFromFilename(title);

          await createDocument({
            name: { en: title, am: title },
            slug: slugify(title.replace(/\.[^/.]+$/, "")),
            documentType,
          } as any);

          toast.success("Document created");
          onChanged?.();
        } catch (e: any) {
          handleError(e);
        }
      },

      upload() {
        setUploadOpen(true);
      },

      details(entity: DmsFolder | DmsFile) {
        openFor(entity);
        setDetailsOpen(true);
      },

      star(entity: DmsFolder | DmsFile) {
        console.log("Star action for:", entity);
        toast.message("Star", { description: "Add backend support if needed." });
      },

      rename(entity: DmsFolder | DmsFile) {
        openFor(entity);
        setRenameOpen(true);
      },

      move(entity: DmsFolder | DmsFile) {
        openFor(entity);
        setMoveOpen(true);
      },

      share(entity: DmsFolder | DmsFile) {
        openFor(entity);
        setShareOpen(true);
      },

      async remove(entity: DmsFolder | DmsFile) {
        const name = (entity as any)?.name ?? "this item";
        const ok = window.confirm(`Remove "${name}"?`);
        if (!ok) return;

        try {
          await softDeleteDocument((entity as any).id);
          toast.success("Removed");
          onChanged?.();
        } catch (e: any) {
          handleError(e);
        }
      },

      async download(file: DmsFile) {
        try {
          const doc = await getDocument(file.id);
          const url = pickDownloadUrl(doc);

          const a = document.createElement("a");
          a.href = url;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          a.click();
        } catch (e: any) {
          handleError(e);
        }
      },

      versionHistory(file: DmsFile) {
        openFor(file);
        setVersionsOpen(true);
      },

      async getVersions(fileId: DmsId) {
        const versions = await listDocumentVersions({ q: String(fileId) } as any);
        return versions;
      },

      async saveNewVersion(fileId: DmsId, note?: string) {
        try {
          await createDocumentVersion({
            documentId: String(fileId),
            note,
          } as any);

          toast.success("New version saved");
          onChanged?.();
        } catch (e: any) {
          handleError(e);
        }
      },

      ui: {
        detailsOpen,
        renameOpen,
        moveOpen,
        shareOpen,
        uploadOpen,
        versionsOpen,
        selected,
        setDetailsOpen,
        setRenameOpen,
        setMoveOpen,
        setShareOpen,
        setUploadOpen,
        setVersionsOpen,
        setSelected,
      },
    };
  }, [
    detailsOpen,
    renameOpen,
    moveOpen,
    shareOpen,
    uploadOpen,
    versionsOpen,
    selected,
    navigate,
    openFor,
    onChanged,
    handleError,
  ]);

  return actions;
}
