import * as React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/shared/common/ui/dialog";
import { Button } from "@/shared/common/ui/button";
import { Input } from "@/shared/common/ui/input";
import { Label } from "@/shared/common/ui/label";

import { useTranslation } from "react-i18next";

export function RenameDialog({
  open,
  onOpenChange,
  title,
  initialName,
  onConfirm,
  isLoading,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  initialName: string;
  onConfirm: (nextName: string) => Promise<void> | void;
  isLoading?: boolean;
}) {
  const { t } = useTranslation();
  const [value, setValue] = React.useState(initialName);

  React.useEffect(() => {
    if (open) setValue(initialName);
  }, [open, initialName]);

  const canSubmit = value.trim().length > 0 && value.trim() !== initialName.trim();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title ?? t('dms.dialogs.rename.title')}</DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          <div className="space-y-2">
            <Label htmlFor="dms-rename-input">{t('dms.dialogs.rename.label')}</Label>
            <Input
              id="dms-rename-input"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={t('dms.dialogs.rename.placeholder')}
              autoFocus
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
              {t('dms.dialogs.rename.actions.cancel')}
            </Button>
            <Button
              onClick={async () => {
                if (!canSubmit) return;
                await onConfirm(value.trim());
                onOpenChange(false);
              }}
              disabled={!canSubmit || isLoading}
            >
              {t('dms.dialogs.rename.actions.save')}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
