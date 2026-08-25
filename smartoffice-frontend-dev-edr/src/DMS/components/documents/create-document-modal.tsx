/* eslint-disable @typescript-eslint/no-explicit-any */
import * as React from "react";
import { z } from "zod";
import { toast } from "sonner";

import { Button } from "@/shared/common/ui/button";
import { Input } from "@/shared/common/ui/input";
import { Card, CardContent } from "@/shared/common/ui/card";
import { Separator } from "@/shared/common/ui/separator";
import { useTranslation } from 'react-i18next';
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";

import { createDocument, type ApiDocument } from "@/DMS/api/dms.api";

type CreateDocType = "word" | "sheet" | "slide";

function slugify(v: string) {
  return v
    .trim()
    .toLowerCase()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function CreateDocumentModal({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated?: (docId: string) => void;
}) {
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);

  const Schema = React.useMemo(() => z.object({
    en: z.string().trim().min(1, t("dms.documents.createDoc.validation.enRequired")),
    am: z.string().trim().optional(),
    slug: z.string().trim().optional(),
    documentType: z.enum(["word", "sheet", "slide"]),
  }), [t]);

  const [en, setEn] = React.useState("");
  const [am, setAm] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [documentType, setDocumentType] = React.useState<CreateDocType>("word");
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (!open) return;
    setEn("");
    setAm("");
    setSlug("");
    setDocumentType("word");
    setIsSubmitting(false);
  }, [open]);

  React.useEffect(() => {
    if (!open) return;
    if (!en) return;
    setSlug((prev) => (prev ? prev : slugify(en)));
  }, [en, open]);

  async function submit() {
    const parsed = Schema.safeParse({
      en,
      am: am || undefined,
      slug: slug || undefined,
      documentType,
    });

    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? t('dms.documents.createDc.validation.invalid'));
      return;
    }

    const finalSlug = parsed.data.slug && parsed.data.slug.trim() ? parsed.data.slug.trim() : slugify(parsed.data.en);

    setIsSubmitting(true);
    try {
      const doc = await createDocument({
        name: { en: parsed.data.en, am: parsed.data.am },
        slug: finalSlug,
        documentType: parsed.data.documentType,
      });

      toast.success(t('dms.documents.createDoc.messages.success'));
      onClose();
      onCreated?.(doc.id);
    } catch (e: any) {
      handleError(e);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <Card className="w-full max-w-lg rounded-2xl">
        <CardContent className="space-y-4 p-5">
          <div className="text-base font-semibold">{t('dms.documents.createDoc.title')}</div>
          <div className="text-sm text-muted-foreground">
            {t('dms.documents.createDoc.description')}
          </div>

          <Separator />

          <div className="space-y-2">
            <div className="text-xs text-muted-foreground">{t('dms.documents.createDoc.fields.en')}</div>
            <Input value={en} onChange={(e) => setEn(e.target.value)} placeholder={t('dms.documents.createDoc.placeholders.en')} />
          </div>

          <div className="space-y-2">
            <div className="text-xs text-muted-foreground">{t('dms.documents.createDoc.fields.am')}</div>
            <Input value={am} onChange={(e) => setAm(e.target.value)} placeholder={t('dms.documents.createDoc.placeholders.am')} />
          </div>

          <div className="space-y-2">
            <div className="text-xs text-muted-foreground">{t('dms.documents.createDoc.fields.slug')}</div>
            <Input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder={t('dms.documents.createDoc.placeholders.slugAuto')} />
          </div>

          <div className="space-y-2">
            <div className="text-xs text-muted-foreground">{t('dms.documents.createDoc.labels.type')}</div>
            <div className="flex flex-wrap gap-2">
              {(["word", "sheet", "slide"] as CreateDocType[]).map((t) => (
                <Button
                  key={t}
                  type="button"
                  variant={documentType === t ? "default" : "outline"}
                  onClick={() => setDocumentType(t)}
                >
                  {t.toUpperCase()}
                </Button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button variant="outline" type="button" onClick={onClose} disabled={isSubmitting}>
              {t('dms.documents.createDoc.actions.cancel')}
            </Button>
            <Button type="button" onClick={submit} disabled={isSubmitting}>
              {isSubmitting ? t('dms.documents.createDoc.actions.creating') : t('dms.documents.createDoc.actions.create')}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
