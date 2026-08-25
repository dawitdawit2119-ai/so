import * as React from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/shared/common/ui/sheet";
import { Separator } from "@/shared/common/ui/separator";
import { Button } from "@/shared/common/ui/button";
import { useTranslation } from "react-i18next"

import { FileText, Folder, Clock, HardDrive, Tag, Shield } from "lucide-react";

export type DmsDetailsItem = {
  id: string;
  name: string;
  type: "file" | "folder";
  sizeBytes?: number | null;
  mimeType?: string | null;
  extension?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  ownerName?: string | null;
  tags?: string[] | null;
  isStarred?: boolean;
  visibility?: "private" | "shared" | "org" | string;
};

function formatBytes(bytes?: number | null) {

  if (bytes === undefined || bytes === null) return "—";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let n = bytes;
  let i = 0;
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024;
    i += 1;
  }
  return `${n.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

function formatDateTime(iso?: string | null) {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleString();
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2">
      <div className="text-sm text-muted-foreground shrink-0">{label}</div>
      <div className="text-sm text-foreground text-right break-all max-w-[60%] min-w-0">{value}</div>
    </div>
  );
}

export function DetailsSheet({
  open,
  onOpenChange,
  item,
  onClose,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: DmsDetailsItem | null;
  onClose?: () => void;
}) {
  const Icon = item?.type === "folder" ? Folder : FileText;
  const { t } = useTranslation();

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Icon className="h-5 w-5" />
            {/* Details */}
            {t('dms.dialogs.details.title')}

          </SheetTitle>
        </SheetHeader>

        <div className="mt-6 space-y-4 flex-1 overflow-y-auto pr-2">
          <div>
            <div className="text-base font-semibold break-words pr-8">{item?.name ?? "—"}</div>
            <div className="text-sm text-muted-foreground">
              {item?.type === "folder" ? t('dms.dialogs.details.folder') : t('dms.dialogs.details.file')}
              {item?.extension ? ` • .${item.extension}` : ""}
              {item?.mimeType ? ` • ${item.mimeType}` : ""}
            </div>
          </div>

          <Separator />

          <div className="space-y-1">
            <Row
              label={t('dms.dialogs.details.labels.size')}
              value={
                <span className="inline-flex items-center gap-2">
                  <HardDrive className="h-4 w-4 text-muted-foreground" />
                  {formatBytes(item?.sizeBytes)}
                </span>
              }
            />

            <Row
              label={t('dms.dialogs.details.labels.updated')}
              value={
                <span className="inline-flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  {formatDateTime(item?.updatedAt)}
                </span>
              }
            />

            <Row label={t('dms.dialogs.details.labels.created')} value={formatDateTime(item?.createdAt)} />
            <Row label={t('dms.dialogs.details.labels.owner')} value={item?.ownerName ?? "—"} />

            <Row
              label={t('dms.dialogs.details.labels.visibility')}
              value={
                <span className="inline-flex items-center gap-2">
                  <Shield className="h-4 w-4 text-muted-foreground" />
                  {item?.visibility ? t(`dms.dialogs.details.visibility.${item.visibility}`, { defaultValue: item.visibility }) : "—"}
                </span>
              }
            />

            <Row
              label={t('dms.dialogs.details.labels.tags')}
              value={
                item?.tags?.length ? (
                  <span className="inline-flex flex-wrap justify-end gap-2">
                    {item.tags.map((t) => (
                      <span
                        key={t}
                        className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-1 text-xs"
                      >
                        <Tag className="h-3 w-3" />
                        {t}
                      </span>
                    ))}
                  </span>
                ) : (
                  "—"
                )
              }
            />
          </div>

          <Separator />

          <div className="flex justify-end">
            <Button
              variant="outline"
              onClick={() => {
                onOpenChange(false);
                onClose?.();
              }}
            >
              {/* Close */}
              {t('dms.dialogs.details.actions.close')}

            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
