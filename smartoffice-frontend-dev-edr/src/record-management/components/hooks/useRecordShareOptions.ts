import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

export type RecordShareLinks = {
  email: string;
  whatsapp: string;
  telegram: string;
};

/**
 * Web-link + native-file share options for a record's PDF attachment. Shared
 * by every "view detail" page that shows a Share button next to Regenerate.
 */
export function useRecordShareOptions(
  attachmentUrl: string | null | undefined,
  subject: string,
) {
  const { t } = useTranslation();

  // External share targets need a real URL — a blob: URL is scoped to this
  // tab and can't be resolved by Gmail/WhatsApp/Telegram once shared.
  const canShareAttachment =
    !!attachmentUrl && !attachmentUrl.startsWith("blob:");

  // These only ever carry a link or text — none of them can attach a real
  // file, so this is a link-only fallback for browsers without Web Share
  // (e.g. desktop Firefox). All three point at the web client explicitly:
  // wa.me redirects through a landing page that offers to hand off to
  // WhatsApp Desktop on Windows if it's installed — web.whatsapp.com skips
  // that and opens the web client directly. Gmail gets its web compose URL
  // instead of mailto:, which the OS silently cancels with no registered
  // mail client. Telegram has no equivalent "web-only" share endpoint —
  // t.me/share/url is the only official share widget, and Telegram Desktop
  // may still offer to open there if it's installed.
  const shareLinks: RecordShareLinks | null = useMemo(() => {
    if (!canShareAttachment) return null;
    const message = `${subject}\n${attachmentUrl}`;
    return {
      email: `https://mail.google.com/mail/?view=cm&fs=1&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`,
      whatsapp: `https://web.whatsapp.com/send?text=${encodeURIComponent(message)}`,
      telegram: `https://t.me/share/url?url=${encodeURIComponent(attachmentUrl!)}&text=${encodeURIComponent(subject)}`,
    };
  }, [canShareAttachment, attachmentUrl, subject]);

  const supportsNativeFileShare =
    canShareAttachment && typeof navigator?.share === "function";
  const [isSharingFile, setIsSharingFile] = useState(false);

  const handleShareFile = async () => {
    if (!attachmentUrl) return;
    setIsSharingFile(true);
    try {
      const res = await fetch(attachmentUrl);
      const blob = await res.blob();
      const file = new File([blob], `${subject || "letter"}.pdf`, {
        type: blob.type || "application/pdf",
      });
      if (!navigator.canShare?.({ files: [file] })) {
        toast.error(
          t(
            "viewDetail.shareFileNotSupported",
            "File sharing isn't supported on this device.",
          ),
        );
        return;
      }
      await navigator.share({ files: [file], title: subject });
    } catch (err) {
      // User dismissing the native share sheet is not an error.
      if ((err as { name?: string })?.name !== "AbortError") {
        toast.error(
          t("viewDetail.shareFileFailed", "Couldn't share the file."),
        );
      }
    } finally {
      setIsSharingFile(false);
    }
  };

  return {
    documentUrl: canShareAttachment ? (attachmentUrl as string) : null,
    shareLinks,
    supportsNativeFileShare,
    isSharingFile,
    handleShareFile,
  };
}
