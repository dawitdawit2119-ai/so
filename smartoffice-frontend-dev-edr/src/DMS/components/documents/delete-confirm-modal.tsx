import React from "react";
import { Button } from "@/shared/common/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/common/ui/dialog";
import { Loader2, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";

interface DeleteConfirmModalProps {
  open: boolean;
  title: string;
  description?: string;
  confirmText?: string;
  loading?: boolean;
  error?: string | null;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
}

export function DeleteConfirmModal({
  open,
  title,
  description,
  confirmText,
  loading,
  error,
  onClose,
  onConfirm,
}: DeleteConfirmModalProps) {
  const { t } = useTranslation();
  return (
    <Dialog open={open} onOpenChange={(v) => (!v ? onClose() : null)}>
      <DialogContent className="fixed left-1/2 top-1/2 z-50 w-[min(92vw,720px)] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-lg border border-dms-border bg-dms-surface p-0 shadow-2xl border-dms-border bg-dms-surface">
        <DialogHeader className="border-b border-dms-border bg-dms-hover px-6 py-4 border-dms-border bg-dms-surface/60 min-w-0">
          <DialogTitle className="block w-full min-w-0 whitespace-normal break-words [overflow-wrap:anywhere] text-xl font-semibold text-dms-text-strong">
            {title}
          </DialogTitle>

          {description ? (
            <DialogDescription className="mt-1 text-dms-text-secondary">
              {description}
            </DialogDescription>
          ) : null}
        </DialogHeader>

        <div className="px-6 py-5">
          <div className="rounded-md border border-[#A4262C] bg-[#FEF6F6] p-4 dark:border-red-900/60 dark:bg-red-950/40">
            <div className="text-sm font-semibold text-[#A4262C] dark:text-red-300">
              {t("dms.documents.delete.warning")}
            </div>
            <div className="mt-1 text-sm text-dms-text-secondary">
              {t("dms.documents.delete.undoWarning")}
            </div>
          </div>

          {error ? (
            <div className="mt-3 rounded-md border border-[#A4262C] bg-[#FEF6F6] px-4 py-3 text-sm text-[#A4262C] dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200">
              {error}
            </div>
          ) : null}
        </div>

        <DialogFooter className="border-t border-dms-border bg-dms-hover px-6 py-4 sm:justify-between border-dms-border bg-dms-surface/60">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={!!loading}
            className="border-dms-border text-dms-text-strong hover:bg-dms-hover border-dms-border text-dms-text hover:bg-dms-hover"
          >
            {t("dms.documents.delete.actions.cancel")}
          </Button>

          <Button
            type="button"
            onClick={onConfirm}
            disabled={!!loading}
            className="bg-[#D13438] text-white hover:bg-[#C42B1F] dark:bg-red-600 dark:hover:bg-red-500"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t("dms.documents.delete.actions.deleting")}
              </>
            ) : (
              <>
                <Trash2 className="mr-2 h-4 w-4" />
                {confirmText ?? t("dms.documents.delete.actions.delete")}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
