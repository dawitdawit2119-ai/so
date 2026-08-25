import * as React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/shared/common/ui/dialog";
import { Button } from "@/shared/common/ui/button";
import { Input } from "@/shared/common/ui/input";
import { Upload } from "lucide-react";
import { useTranslation } from 'react-i18next';

export function UploadDialog({
  open,
  onOpenChange,
  onUpload,
  isLoading,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpload: (files: FileList) => Promise<void> | void;
  isLoading?: boolean;
}) {
  const [files, setFiles] = React.useState<FileList | null>(null);
  const { t } = useTranslation();

  React.useEffect(() => {
    if (open) setFiles(null);
  }, [open]);

  const canSubmit = !!files?.length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t('dms.dialogs.upload.title')}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="rounded-lg border border-dashed p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-md bg-muted p-2">
                <Upload className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <div className="text-sm font-medium">{t('dms.dialogs.uploads.instruction')}</div>
                <div className="text-xs text-muted-foreground">
                  {t('dms.dialogs.upload.hint')}
                </div>
              </div>
            </div>

            <div className="mt-4">
              <Input
                type="file"
                multiple
                onChange={(e) => setFiles(e.target.files)}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
             {t('dms.dialogs.upload.actions.cancel')}
            </Button>
            <Button
              className="bg-[#A043F0] hover:bg-[#8a36d0]"
              disabled={!canSubmit || isLoading}
              onClick={async () => {
                if (!files) return;
                await onUpload(files);
                onOpenChange(false);
              }}
            >
              {t('dms.dialogs.upload.actions.upload')}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
