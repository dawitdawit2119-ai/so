import * as React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/shared/common/ui/dialog";
import { Button } from "@/shared/common/ui/button";
import { ScrollArea } from "@/shared/common/ui/scroll-area";
import { Folder } from "lucide-react";
import { useTranslation } from 'react-i18next';


export type MoveTargetFolder = { id: string; name: string };
export function MoveDialog({
  open,
  onOpenChange,
  title,
  folders,
  currentFolderId,
  onConfirm,
  isLoading,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  folders: MoveTargetFolder[];
  currentFolderId?: string | null;
  onConfirm: (folderId: string | null) => Promise<void> | void;
  isLoading?: boolean;
}) {
  const { t } = useTranslation();
  const displayTitle = title ?? t('dms.dialogs.move.title');
  const [selectedId, setSelectedId] = React.useState<string | null>(currentFolderId ?? null);

  React.useEffect(() => {
    if (open) setSelectedId(currentFolderId ?? null);
  }, [open, currentFolderId]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{displayTitle}</DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          <ScrollArea className="h-72 rounded-md border">
            <div className="p-2">
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className={`w-full flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors ${selectedId === null ? "bg-muted" : "hover:bg-muted/50"
                  }`}
              >
                <Folder className="h-4 w-4 text-muted-foreground" />
                <span className="flex-1 text-left">{t('dms.dialogs.move.root')}</span>
              </button>

              <div className="mt-1 space-y-1">
                {folders.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setSelectedId(f.id)}
                    className={`w-full flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors ${selectedId === f.id ? "bg-muted" : "hover:bg-muted/50"
                      }`}
                  >
                    <Folder className="h-4 w-4 text-muted-foreground" />
                    <span className="flex-1 text-left">{f.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </ScrollArea>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
              {t('dms.dialogs.move.actions.cancel')}
            </Button>
            <Button
              onClick={async () => {
                await onConfirm(selectedId);
                onOpenChange(false);
              }}
              disabled={isLoading}
            >
              {t('dms.dialogs.move.actions.move')}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
