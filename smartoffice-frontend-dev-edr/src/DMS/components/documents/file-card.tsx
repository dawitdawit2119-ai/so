import * as React from 'react'
import type { DmsFile } from "../../types/dms";
import { Card } from "@/shared/common/ui/card";
import { FileText } from "lucide-react";
import { ItemKebabMenu } from "./item-kebab-menu";
import { formatBytes, formatDateTime, getFileIcon } from "../../lib/formatters";
import { useTranslation } from "react-i18next";

export function FileCard({
  file,
  actions,
}: {
  file: DmsFile;
  actions: {
    preview: () => void;
    details: () => void;
    star: () => void;
    move: () => void;
    rename: () => void;
    share: () => void;
    remove: () => void;
    download: () => void;
  };
}) {
  const { t } = useTranslation();
  const FileIcon = getFileIcon(file.ext);



  return (
    <Card className="group relative overflow-hidden rounded-xl border bg-background hover:shadow-sm transition">
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center text-lg">
              <FileIcon className="h-6 w-6 text-muted-foreground" />
            </div>

            <div className="min-w-0">
              <div className="truncate font-medium">{file.name}</div>
              <div className="text-xs text-muted-foreground">
                {formatBytes(file.sizeBytes)} {t('dms.documents.fileCard.metadataSeparator')} {formatDateTime(file.updatedAt)}
              </div>
            </div>
          </div>

          <ItemKebabMenu
            item={file}
            onPreview={actions.preview}
            onDetails={actions.details}
            onStar={actions.star}
            onMove={actions.move}
            onRename={actions.rename}
            onShare={actions.share}
            onDelete={actions.remove}
            onDownload={actions.download}
          />
        </div>

        <div className="mt-3">
          <button
            type="button"
            onClick={actions.preview}
            className="inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition"
          >
            <FileText className="h-4 w-4" />
            {t('dms.documents.fileCard.preview')}
          </button>
        </div>
      </div>
    </Card>
  );
}