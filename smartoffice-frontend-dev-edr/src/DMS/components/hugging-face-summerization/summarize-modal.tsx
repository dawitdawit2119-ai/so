/* eslint-disable @typescript-eslint/no-explicit-any */
import * as React from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/shared/common/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/shared/common/ui/dialog";
import { Textarea } from "@/shared/common/ui/textarea";
import { Loader2, Copy, X } from "lucide-react";
import { toast } from "sonner";
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";

type Props = {
  open: boolean;
  onClose: () => void;

  onSummarize: (inputText: string) => Promise<string>;
};

export function SummarizeModal({ open, onClose, onSummarize }: Props) {
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);
  const uiLabels = React.useMemo(
    () => ({
      title: t("summarizeModal.title"),
      pasteContent: t("summarizeModal.pasteContent"),
      pastePlaceholder: t("summarizeModal.pastePlaceholder"),
      summary: t("summarizeModal.summary"),
      summaryPlaceholder: t("summarizeModal.summaryPlaceholder"),
      copy: t("summarizeModal.actions.copy"),
      cancel: t("summarizeModal.actions.cancel"),
      summarize: t("summarizeModal.actions.summarize"),
      msgPasteFirst: t("summarizeModal.messages.pasteFirst"),
      msgNoSummary: t("summarizeModal.messages.noSummary"),
      msgFailed: t("summarizeModal.messages.failed"),
      msgCopied: t("summarizeModal.messages.copied"),
    }),
    [t],
  );

  const [input, setInput] = React.useState("");
  const [output, setOutput] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    if (!open) return;
    setInput("");
    setOutput("");
    setLoading(false);
  }, [open]);
  const run = async () => {
    const text = input.trim();
    if (!text) {
      toast.error(uiLabels.msgFailed);
      return;
    }
    try {
      setLoading(true);
      setOutput("");
      const summary = await onSummarize(text);
      setOutput(summary || "");
      if (!summary) toast.message(uiLabels.msgNoSummary);
    } catch (e: any) {
      handleError(e);
    } finally {
      setLoading(false);
    }
  };

  const copy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    toast.success(uiLabels.msgCopied);
  };

  return (
    <Dialog open={open} onOpenChange={(v) => (!v ? onClose() : null)}>
      <DialogContent className="max-w-3xl p-0 overflow-hidden">
        <DialogHeader className="px-4 py-3 border-b flex items-center justify-between">
          <DialogTitle className="text-sm font-semibold">
            {uiLabels.title}
          </DialogTitle>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </DialogHeader>

        <div className="p-4 space-y-3">
          <div className="grid gap-3 md:grid-cols-2">
            <div className="space-y-2">
              <div className="text-xs font-medium text-dms-text-secondary">
                {uiLabels.pasteContent}
              </div>
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={uiLabels.pastePlaceholder}
                className="min-h-[240px]"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="text-xs font-medium text-dms-text-secondary">
                  {uiLabels.summary}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={copy}
                  disabled={!output}
                  className="h-8"
                >
                  <Copy className="mr-2 h-4 w-4" />
                  {uiLabels.copy}
                </Button>
              </div>

              <Textarea
                value={output}
                readOnly
                placeholder={uiLabels.summaryPlaceholder}
                className="min-h-[240px]"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2">
            <Button variant="outline" onClick={onClose} disabled={loading}>
              {uiLabels.cancel}
            </Button>

            <Button onClick={run} disabled={loading}>
              {loading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              {uiLabels.summarize}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
