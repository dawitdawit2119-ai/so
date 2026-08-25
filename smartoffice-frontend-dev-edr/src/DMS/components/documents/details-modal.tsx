import React from "react";
import { Info } from "lucide-react";
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/shared/common/ui/dialog";
import { DmsDialogContent } from "@/DMS/components/ui/dms-dialog";
import { cn } from "@/shared/lib/utils";
import { useTranslation } from "react-i18next";

interface DetailsModalProps {
  open: boolean;
  title: string;
  description?: string;
  items: Array<{ label: string; value?: React.ReactNode }>;
  onClose: () => void;
  onOpenPage: () => void;
}

export function DetailsModal({
  open,
  title,
  description,
  items,
  onClose,
  onOpenPage,
}: DetailsModalProps) {
  const { t } = useTranslation();
  const safeItems = React.useMemo(
    () =>
      (items ?? []).filter((it) => {
        const key = String(it.label || "").trim().toLowerCase();
        return key !== "id" && !key.endsWith(" id") && !key.endsWith("id");
      }),
    [items],
  );

  return (
    <Dialog open={open} onOpenChange={(v) => (!v ? onClose() : null)}>
      <DmsDialogContent className="w-[min(92vw,420px)] p-0" showClose>
        <div className="border-b border-dms-border px-5 py-4">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-md bg-dms-accent-subtle text-dms-accent">
            <Info className="h-5 w-5" />
          </div>
          <DialogTitle className="break-words pr-8 text-base font-semibold text-dms-text-strong">
            {title}
          </DialogTitle>
          <DialogDescription className="mt-1 break-words pr-8 text-sm text-dms-text-secondary">
            {description ||
              t("dms.documents.detailModel.title", {
                defaultValue: "Details",
              })}
          </DialogDescription>
        </div>

        <div className="max-h-[60vh] overflow-y-auto bg-dms-surface px-5 py-2">
          {safeItems.length ? (
            <div className="divide-y divide-dms-border">
              {safeItems.map((it) => (
                <div key={String(it.label)} className="min-w-0 py-3">
                  <div className="text-xs font-medium text-dms-text-secondary">
                    {it.label}
                  </div>
                  <div className="mt-1 break-words text-sm text-dms-text-strong">
                    {it.value ?? (
                      <span className="text-dms-text-disabled">-</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="px-4 py-10 text-center">
              <div className="text-sm font-semibold text-dms-text-strong">
                {t("dms.documents.detailModel.empty.title")}
              </div>
              <div className="mt-1 text-sm text-dms-text-secondary">
                {t("dms.documents.detailModel.empty.subtitle")}
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="shrink-0 border-t border-dms-border bg-dms-surface px-5 py-4 sm:justify-end">
          <button
            type="button"
            onClick={onOpenPage}
            className={cn(
              "inline-flex h-9 items-center justify-center rounded-full px-4",
              "border border-dms-border text-sm font-medium text-dms-text-strong",
              "transition-colors hover:bg-dms-hover",
              "focus:outline-none focus-visible:ring-2 focus-visible:ring-dms-ring",
            )}
          >
            {t("dms.documents.detailModel.actions.open", {
              defaultValue: "Open details",
            })}
          </button>
          <button
            type="button"
            onClick={onClose}
            className={cn(
              "inline-flex h-9 items-center justify-center rounded-full px-4",
              "bg-dms-accent text-sm font-medium text-dms-accent-foreground",
              "transition-colors hover:bg-dms-accent-hover",
              "focus:outline-none focus-visible:ring-2 focus-visible:ring-dms-ring",
            )}
          >
            {t("dms.documents.detailModel.actions.close")}
          </button>
        </DialogFooter>
      </DmsDialogContent>
    </Dialog>
  );
}
