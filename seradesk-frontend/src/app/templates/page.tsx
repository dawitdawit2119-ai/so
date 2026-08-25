"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { FileDown, ImageDown, Save } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { AssetLibrary, type AssetInfo } from "@/components/canvas/AssetLibrary";
import type { CanvasEditorHandle } from "@/components/canvas/CanvasEditor";
import {
  PAGE_WIDTH,
  newId,
  parseLayout,
  type CanvasElement,
} from "@/components/canvas/types";
import { Button, ErrorNote, Input, Modal, PageTitle, StatusBadge } from "@/components/ui";
import { downloadDataUrl, exportPdfFromImages } from "@/lib/exporters";

const CanvasEditor = dynamic(
  () => import("@/components/canvas/CanvasEditor").then((m) => m.CanvasEditor),
  { ssr: false, loading: () => <p className="p-8 text-sm text-slate-400">Loading canvas…</p> },
);

interface TemplateRow {
  id: string;
  departmentId: string | null;
  name: string;
  layout: string;
  status: string;
  updatedAt: string;
}

export default function TemplateStudioPage() {
  const editorRef = useRef<CanvasEditorHandle>(null);
  const [templates, setTemplates] = useState<TemplateRow[]>([]);
  const [current, setCurrent] = useState<TemplateRow | null>(null);
  const [elements, setElements] = useState<CanvasElement[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [busy, setBusy] = useState(false);

  const fail = (e: unknown) =>
    setError(e instanceof ApiError ? e.message : "Request failed — check letters.templates.manage permission");

  const reload = useCallback(() => {
    api.get<TemplateRow[]>("/api/v2/letter-templates").then(setTemplates).catch(fail);
  }, []);
  useEffect(reload, [reload]);

  const open = (template: TemplateRow) => {
    setCurrent(template);
    setElements(parseLayout(template.layout).elements);
    setError(null);
  };

  const create = async () => {
    setBusy(true);
    try {
      const created = await api.post<TemplateRow>("/api/v2/letter-templates", {
        name,
        departmentId: departmentId || null,
        layout: { page: { width: 595, height: 842 }, elements: [] },
      });
      setCreating(false);
      setName("");
      setDepartmentId("");
      reload();
      open(created);
    } catch (e) {
      fail(e);
    } finally {
      setBusy(false);
    }
  };

  const save = async () => {
    if (!current) return;
    setBusy(true);
    setError(null);
    try {
      await api.put(`/api/v2/letter-templates/${current.id}/layout`, {
        layout: { page: { width: 595, height: 842 }, elements },
      });
      reload();
    } catch (e) {
      fail(e);
    } finally {
      setBusy(false);
    }
  };

  const activate = async () => {
    if (!current) return;
    try {
      const updated = await api.patch<TemplateRow>(`/api/v2/letter-templates/${current.id}/activate`);
      setCurrent(updated);
      reload();
    } catch (e) {
      fail(e);
    }
  };

  const placeAsset = (asset: AssetInfo) => {
    if (!asset.downloadUrl) return;
    setElements((prev) => [
      ...prev,
      {
        id: newId(),
        type: "image",
        x: PAGE_WIDTH / 2 - 75,
        y: 300,
        rotation: 0,
        width: 150,
        height: 90,
        assetId: asset.id,
        src: asset.downloadUrl!,
      },
    ]);
  };

  const exportPng = () => {
    const dataUrl = editorRef.current?.toDataURL(3);
    if (dataUrl) downloadDataUrl(dataUrl, `${current?.name ?? "template"}.png`);
  };

  const exportPdf = async () => {
    const dataUrl = editorRef.current?.toDataURL(3);
    if (dataUrl) await exportPdfFromImages([dataUrl], `${current?.name ?? "template"}.pdf`);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <PageTitle>Template studio</PageTitle>
          <p className="mt-1 text-sm text-ink-soft">
            Design the letterheads and layers behind every official PDF.
          </p>
        </div>
        <Button onClick={() => setCreating(true)}>New template</Button>
      </div>
      <ErrorNote message={error} />

      <div className="flex gap-4">
        <aside className="w-52 shrink-0 space-y-2">
          <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-400">Templates</h4>
          {templates.length === 0 && (
            <p className="text-xs text-slate-400">No templates yet.</p>
          )}
          {templates.map((template) => (
            <button
              key={template.id}
              onClick={() => open(template)}
              className={`w-full rounded-xl border px-3.5 py-2.5 text-left text-sm shadow-sm transition-all ${
                current?.id === template.id
                  ? "border-primary-400 bg-white shadow-glow"
                  : "border-outline bg-white hover:border-slate-300"
              }`}
            >
              <span className="block font-medium text-ink">{template.name}</span>
              <span className="mt-1 flex items-center justify-between">
                <span className="text-[10px] text-slate-400">
                  {template.departmentId ? "department" : "tenant-wide"}
                </span>
                <StatusBadge status={template.status} />
              </span>
            </button>
          ))}
        </aside>

        {current ? (
          <div className="flex-1 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Button onClick={save} disabled={busy}>
                <span className="flex items-center gap-1.5">
                  <Save size={14} /> {busy ? "Saving…" : "Save layout"}
                </span>
              </Button>
              {current.status !== "ACTIVE" && (
                <Button variant="secondary" onClick={activate}>
                  Publish (make active)
                </Button>
              )}
              <Button variant="secondary" onClick={exportPng}>
                <span className="flex items-center gap-1.5">
                  <ImageDown size={14} /> PNG
                </span>
              </Button>
              <Button variant="secondary" onClick={exportPdf}>
                <span className="flex items-center gap-1.5">
                  <FileDown size={14} /> PDF
                </span>
              </Button>
            </div>
            <div className="flex gap-4">
              <CanvasEditor ref={editorRef} elements={elements} onChange={setElements} />
              <aside className="w-52 shrink-0">
                <AssetLibrary onPick={placeAsset} />
              </aside>
            </div>
          </div>
        ) : (
          <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white/60 py-24 text-sm text-slate-400">
            Select a template on the left, or create a new one.
          </div>
        )}
      </div>

      {creating && (
        <Modal title="New letter template" onClose={() => setCreating(false)}>
          <div className="space-y-4">
            <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} />
            <Input
              label="Department ID (empty = tenant-wide default)"
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
            />
            <ErrorNote message={error} />
            <Button className="w-full" onClick={create} disabled={busy}>
              {busy ? "Creating…" : "Create"}
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
