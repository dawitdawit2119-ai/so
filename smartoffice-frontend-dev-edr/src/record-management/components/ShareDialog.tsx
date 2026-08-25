import React from "react";
import { useTranslation } from "react-i18next";
import { Copy, Mail, MonitorSmartphone, Share2 } from "lucide-react";
import { FaWhatsapp, FaTelegramPlane } from "react-icons/fa";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/shared/common/ui/dialog";
import { Separator } from "@/shared/common/ui/separator";

export type ShareWebLinks = {
  email: string;
  whatsapp: string;
  telegram: string;
};

interface ShareDialogProps {
  isOpen: boolean;
  onClose: () => void;
  documentUrl: string | null;
  shareLinks: ShareWebLinks | null;
  canNativeShare: boolean;
  isSharingFile: boolean;
  onNativeShare: () => void | Promise<void>;
}

const webShareItemClass =
  "flex items-center gap-3 w-full rounded-lg border border-gray-200 dark:border-gray-700 px-4 py-3 text-sm font-medium text-gray-900 dark:text-gray-100 hover:border-primary-300 dark:hover:border-primary-600 hover:bg-primary-50/40 dark:hover:bg-primary-900/20 transition-colors cursor-pointer";

export const ShareDialog: React.FC<ShareDialogProps> = ({
  isOpen,
  onClose,
  documentUrl,
  shareLinks,
  canNativeShare,
  isSharingFile,
  onNativeShare,
}) => {
  const { t } = useTranslation();

  const handleCopyLink = async () => {
    if (!documentUrl) return;
    try {
      await navigator.clipboard.writeText(documentUrl);
      toast.success(t("viewDetail.linkCopied", "Link copied to clipboard"));
    } catch {
      toast.error(t("viewDetail.copyLinkFailed", "Couldn't copy the link"));
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <Share2 className="w-5 h-5 text-primary-600" />
            <DialogTitle>
              {t("viewDetail.shareDocument", "Share Document")}
            </DialogTitle>
          </div>
          {!documentUrl && (
            <DialogDescription>
              {t(
                "viewDetail.shareUnavailable",
                "The document isn't ready to share yet.",
              )}
            </DialogDescription>
          )}
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
              {t("viewDetail.shareOnTheWeb", "Share on the Web")}
            </p>

            <a
              href={shareLinks?.email}
              target="_blank"
              rel="noopener noreferrer"
              className={`${webShareItemClass} ${!shareLinks ? "pointer-events-none opacity-50" : ""}`}
            >
              <Mail className="h-4 w-4 shrink-0 text-red-500" />
              {t("viewDetail.gmail", "Gmail")}
            </a>

            <a
              href={shareLinks?.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className={`${webShareItemClass} ${!shareLinks ? "pointer-events-none opacity-50" : ""}`}
            >
              <FaWhatsapp className="h-4 w-4 shrink-0 text-green-500" />
              {t("viewDetail.whatsappWeb", "WhatsApp Web")}
            </a>

            <a
              href={shareLinks?.telegram}
              target="_blank"
              rel="noopener noreferrer"
              className={`${webShareItemClass} ${!shareLinks ? "pointer-events-none opacity-50" : ""}`}
            >
              <FaTelegramPlane className="h-4 w-4 shrink-0 text-sky-500" />
              {t("viewDetail.telegramWeb", "Telegram Web")}
            </a>

            <button
              type="button"
              onClick={handleCopyLink}
              disabled={!documentUrl}
              className={`${webShareItemClass} disabled:pointer-events-none disabled:opacity-50`}
            >
              <Copy className="h-4 w-4 shrink-0 text-gray-500" />
              {t("viewDetail.copyLink", "Copy Link")}
            </button>
          </div>

          {canNativeShare && (
            <>
              <Separator />
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                  {t("viewDetail.moreSharingOptions", "More Sharing Options")}
                </p>
                <button
                  type="button"
                  onClick={onNativeShare}
                  disabled={isSharingFile}
                  className={`${webShareItemClass} disabled:pointer-events-none disabled:opacity-50`}
                >
                  <MonitorSmartphone
                    className={`h-4 w-4 shrink-0 text-primary-600 ${isSharingFile ? "animate-pulse" : ""}`}
                  />
                  {isSharingFile
                    ? t("viewDetail.sharingFile", "Sharing…")
                    : t("viewDetail.openWindowsShare", "Open Windows Share")}
                </button>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ShareDialog;
