import * as React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/shared/common/ui/dialog";
import { Button } from "@/shared/common/ui/button";
import { Input } from "@/shared/common/ui/input";
import { Label } from "@/shared/common/ui/label";
import { Separator } from "@/shared/common/ui/separator";
import { Check, Copy, Link2 } from "lucide-react";
import { useTranslation } from 'react-i18next';

export function ShareDialog({
  open,
  onOpenChange,
  itemName,
  shareUrl,
  onGenerateLink,
  onRevokeLink,
  isLoading,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  itemName: string;
  shareUrl?: string | null;
  onGenerateLink: () => Promise<string> | string;
  onRevokeLink?: () => Promise<void> | void;
  isLoading?: boolean;
}) {
  const [copied, setCopied] = React.useState(false);
  const url = shareUrl ?? "";
  const { t } = useTranslation();

  async function handleCopy() {
    if (!url) return;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t('dms.dialogs.share.title')}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="text-sm text-muted-foreground">
            {t('dms.dialogs.share.description')} <span className="font-medium text-foreground">{itemName}</span>
          </div>

          <Separator />

          <div className="space-y-2">
            <Label htmlFor="dms-share-url">{t('dms.dialogs.share.label')}  </Label>
            <div className="flex gap-2">
              <Input id="dms-share-url" value={url || t('dms.dialogs.share.noLink')} readOnly />
              <Button variant="outline" size="icon" onClick={handleCopy} disabled={!url}>
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>

            <div className="flex gap-2">
              <Button
                className="bg-[#A043F0] hover:bg-[#8a36d0]"
                onClick={async () => {
                  await onGenerateLink();
                }}
                disabled={isLoading}
              >
                <Link2 className="h-4 w-4 mr-2" />
                {url ? t('dms.dialogs.share.actions.regenerate') : t('dms.dialogs.share.actions.generate')}
              </Button>

              {onRevokeLink && (
                <Button variant="outline" onClick={() => onRevokeLink()} disabled={!url || isLoading}>
                  {t('dms.dialogs.share.actions.revoke')}
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
