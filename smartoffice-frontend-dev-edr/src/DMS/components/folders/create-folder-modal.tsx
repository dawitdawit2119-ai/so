/* eslint-disable @typescript-eslint/no-explicit-any */
import * as React from "react";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import { toast } from "sonner";
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";
import { Loader2, Folder, X } from "lucide-react";
import { Button } from "@/shared/common/ui/button";
import { Input } from "@/shared/common/ui/input";
import { Card, CardContent } from "@/shared/common/ui/card";

import { createFolder } from "@/DMS/api/folders.api";

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function slugify(v: string) {
  return v
    .trim()
    .toLowerCase()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const Schema = z.object({
  name: z.string().trim().min(1, "Folder name is required"),
  slug: z.string().trim().min(1, "Slug is required"),
});

export function CreateFolderModal({
  open,
  onClose,
  parentId,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  parentId: string | null;
  onCreated?: () => void;
}) {
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);

  const uiLabels = React.useMemo(
    () => ({
      title: t("createFolder.title"),
      subtitle: t("createFolder.subtitle"),
      folderNameEn: t("createFolder.labels.nameEn"),
      folderNameAm: t("createFolder.labels.nameAm"),
      optional: t("createFolder.labels.optional"),
      nameDescription: t("createFolder.labels.nameDescription"),
      slug: t("createFolder.labels.slug"),
      slugAuto: t("createFolder.labels.slugAuto"),
      slugDescription: t("createFolder.labels.slugDescription"),
      tipsTitle: t("createFolder.tips.title"),
      tipsSubtitle: t("createFolder.tips.subtitle"),
      tip1: t("createFolder.tips.item1"),
      tip2: t("createFolder.tips.item2"),
      tip3: t("createFolder.tips.item3"),
      preview: t("createFolder.preview"),
      untitled: t("createFolder.untitled"),
      cancel: t("createFolder.actions.cancel"),
      create: t("createFolder.actions.create"),
      creating: t("createFolder.actions.creating"),
      success: t("createFolder.messages.success"),
      error: t("createFolder.messages.error"),
      press: t("createFolder.hints.press"),
      esc: t("createFolder.hints.esc"),
      toClose: t("createFolder.hints.toClose"),
      tapOutside: t("createFolder.hints.tapOutside"),
      slugPlaceholder: t("createFolder.labels.slugPlaceholder"),
    }),
    [t],
  );
  const [name, setName] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [slugTouched, setSlugTouched] = React.useState(false);
  const [slug, setSlug] = React.useState("");
  React.useEffect(() => {
    if (!open) return;
    setName("");
    setSlugTouched(false);
    setIsSubmitting(false);
  }, [open]);

  React.useEffect(() => {
    if (!open) return;
    if (!name) return;
    if (slugTouched) return;
    setSlug(slugify(name));
  }, [name, open, slugTouched]);

  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

   const computedSlug = slugTouched ? slug : slugify(name);
   const canSubmit = Schema.safeParse({ name, slug: computedSlug }).success;

  async function submit() {
    const computedSlug = slugTouched ? slug : slugify(name);
    const parsed = Schema.safeParse({ name, slug: computedSlug });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? t("createFolder.messages.invalidInput"));
      return;
    }

    setIsSubmitting(true);
    try {
      await createFolder({
        name: { en: parsed.data.name, am: parsed.data.name },
        parentId: parentId ?? null,
        slug: parsed.data.slug,
      });

      toast.success(uiLabels.success);
      onClose();
      onCreated?.();
    } catch (e: any) {
      handleError(e);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-label="Create folder"
    >
      <div
        className="absolute inset-0 bg-black/35 dark:bg-black/50"
        onClick={() => !isSubmitting && onClose()}
      />

      <div className="absolute inset-0 flex items-end md:items-center justify-center p-0 md:p-4">
        <Card
          className={cn(
            "w-full bg-dms-surface shadow-2xl border border-dms-border",
            "rounded-t-2xl md:rounded-2xl",
            "max-w-none md:max-w-[720px]",
            "max-h-[90dvh] md:max-h-[85vh]",
          )}
        >
          <CardContent className="p-0 flex flex-col max-h-[inherit]">
            <div className="flex items-start justify-between gap-3 border-b border-dms-border px-4 md:px-6 py-4">
              <div className="flex items-start gap-3 min-w-0">
                <div className="mt-0.5 flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF4CE] dark:bg-yellow-950 border border-[#F2C661] dark:border-yellow-600 shrink-0">
                  <Folder className="h-5 w-5 text-[#8A6A00] dark:text-yellow-400" />
                </div>

                <div className="min-w-0">
                  <div className="text-base md:text-lg font-semibold text-dms-text-strong-strong truncate">
                    {uiLabels.title}
                  </div>
                  <div className="mt-0.5 text-xs md:text-sm text-dms-text-secondary">
                    {uiLabels.subtitle}{" "}
                    <span className="font-mono text-dms-text-strong">
                      {parentId ?? "root"}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => !isSubmitting && onClose()}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md hover:bg-dms-hover text-dms-text-strong shrink-0"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="px-4 md:px-6 py-4 md:py-5 overflow-auto">
              <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-4 md:gap-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="text-sm font-medium text-dms-text-strong-strong">
                      {uiLabels.folderNameEn}
                    </div>
                    <Input
                      autoFocus
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={uiLabels.folderNameEn}
                      className="h-11 rounded-xl border border-dms-border bg-dms-surface px-4 text-dms-text-strong-strong focus:border-dms-accent focus:border-dms-accent focus:ring-2 focus:ring-dms-ring/25 focus:ring-dms-ring/25"
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !isSubmitting && canSubmit)
                          submit();
                      }}
                    />
                    <div className="text-xs text-dms-text-secondary">
                      {uiLabels.nameDescription}
                    </div>
                  </div>

                  {/* <div className="space-y-2">
                    <div className="text-sm font-medium text-dms-text-strong-strong">
                      {uiLabels.folderNameAm}
                      <span className="text-xs text-dms-text-secondary font-normal">
                        {uiLabels.optional}
                      </span>
                    </div>
                    <Input
                      value={am}
                      onChange={(e) => setAm(e.target.value)}
                      placeholder={t("createFolder.labels.nameAmPlaceholder")}
                      className="h-11 rounded-xl border border-dms-border bg-dms-surface px-4 text-dms-text-strong-strong focus:border-dms-accent focus:border-dms-accent focus:ring-2 focus:ring-dms-ring/25 focus:ring-dms-ring/25"
                    />
                  </div> */}

                  {/* <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-sm font-medium text-dms-text-strong-strong">
                        {uiLabels.slug}
                      </div>
                      <button
                        type="button"
                        className="text-xs text-dms-accent hover:underline disabled:opacity-50"
                        onClick={() => {
                          setSlug(slugify(en || slug));
                          setSlugTouched(false);
                        }}
                        disabled={isSubmitting}
                      >
                        [{uiLabels.slugAuto}]
                      </button>
                    </div>

                    <Input
                      value={slug}
                      onChange={(e) => {
                        setSlugTouched(true);
                        setSlug(e.target.value);
                      }}
                      placeholder={uiLabels.slugPlaceholder}
                      className="h-11 rounded-xl border border-dms-border bg-dms-surface px-4 font-mono text-dms-text-strong-strong focus:border-dms-accent focus:border-dms-accent focus:ring-2 focus:ring-dms-ring/25 focus:ring-dms-ring/25"
                    />

                    <div className="text-xs text-dms-text-secondary">
                      {uiLabels.slugDescription}
                    </div>
                  </div> */}
                </div>

                {/* <div className="rounded-2xl border border-dms-border bg-dms-surface-secondary p-4 md:p-5">
                  <div className="flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-dms-surface border border-dms-border shrink-0">
                      <Info className="h-4 w-4 text-dms-text-secondary" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-dms-text-strong-strong">
                        {}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-dms-text-strong-strong">
                          {uiLabels.tipsTitle}
                        </div>
                        <div className="text-xs text-dms-text-secondary">
                          {uiLabels.tipsSubtitle}
                        </div>
                      </div>
                    </div>

                  <div className="mt-4 space-y-3 text-sm text-dms-text-secondary">
                    <div className="flex items-start gap-2">
                      <div className="mt-1.5 h-2 w-2 rounded-full bg-dms-accent " />
                      <div>{uiLabels.tip1}</div>
                    </div>
                    <div className="flex items-start gap-2">
                      <div className="mt-1.5 h-2 w-2 rounded-full bg-dms-accent " />
                      <div>{uiLabels.tip2}</div>
                    </div>
                    <div className="flex items-start gap-2">
                      <div className="mt-1.5 h-2 w-2 rounded-full bg-dms-accent " />
                      <div>{uiLabels.tip3}</div>
                    </div>
                  </div>

                  <div className="mt-5 rounded-xl border border-dms-border bg-dms-surface p-3">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-dms-text-secondary" />
                      <div className="text-xs font-medium text-dms-text-strong-strong">
                        {uiLabels.preview}
                      </div>
                    </div>
                    <div className="mt-2 text-sm text-dms-text-strong-strong font-semibold truncate">
                      {en.trim() ? en.trim() : uiLabels.untitled}
                    </div>
                    <div className="mt-1 text-xs text-dms-text-secondary font-mono truncate">
                      /{slug.trim() ? slug.trim() : uiLabels.slug}
                    </div>
                  </div>
                </div> */}
              </div>
            </div>

            <div className="flex flex-col-reverse md:flex-row md:items-center md:justify-between gap-3 border-t border-dms-border px-4 md:px-6 py-4">
              <div className="text-xs text-dms-text-secondary hidden md:block">
                {uiLabels.press}{" "}
                <span className="font-mono text-dms-text-strong">
                  {uiLabels.esc}
                </span>{" "}
                {uiLabels.toClose}
              </div>

              <div className="flex flex-col md:flex-row items-stretch md:items-center justify-stretch md:justify-end gap-2">
                <Button
                  variant="outline"
                  type="button"
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="h-10 rounded-xl border-dms-border text-dms-text-strong hover:bg-dms-hover w-full md:w-auto"
                >
                  {uiLabels.cancel}
                </Button>

                <Button
                  type="button"
                  onClick={submit}
                  disabled={isSubmitting || !canSubmit}
                  className="h-10 rounded-xl bg-dms-accent text-white hover:bg-dms-accent-hover disabled:bg-dms-hover disabled:bg-dms-hover disabled:text-dms-text-disabled disabled:text-dms-text-disabled w-full md:w-auto"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {uiLabels.creating}
                    </>
                  ) : (
                    uiLabels.create
                  )}
                </Button>
              </div>

              <div className="text-[11px] text-dms-text-secondary md:hidden">
                {uiLabels.tapOutside}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
