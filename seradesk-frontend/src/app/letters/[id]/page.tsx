"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import dynamic from "next/dynamic";
import {
  BadgeCheck,
  EyeOff,
  FileDown,
  FileText,
  Flame,
  Lock,
  Paintbrush,
  Paperclip,
  Pencil,
  Save,
  Send,
  Truck,
} from "lucide-react";
import { AssetLibrary, type AssetInfo } from "@/components/canvas/AssetLibrary";
import { PositionPicker } from "@/components/PositionPicker";
import { useToast } from "@/lib/toast";
import type { CanvasEditorHandle } from "@/components/canvas/CanvasEditor";
import { PAGE_WIDTH, newId, parseLayout, type CanvasElement } from "@/components/canvas/types";
import { downloadDataUrl, exportPdfFromImages, snapshotElement } from "@/lib/exporters";

const CanvasEditor = dynamic(
  () => import("@/components/canvas/CanvasEditor").then((m) => m.CanvasEditor),
  { ssr: false, loading: () => <p className="p-8 text-sm text-slate-400">Loading canvas…</p> },
);
import {
  API_BASE,
  api,
  ApiError,
  loadSession,
  type ActionResponse,
  type AttachmentResponse,
  type DeliveryResponse,
  type LetterCommentResponse,
  type LetterResponse,
} from "@/lib/api";
import {
  Button,
  Card,
  EmptyState,
  ErrorNote,
  Input,
  Modal,
  StatusBadge,
  TextArea,
  formatDate,
} from "@/components/ui";

export default function LetterDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [letter, setLetter] = useState<LetterResponse | null>(null);
  const [history, setHistory] = useState<ActionResponse[]>([]);
  const [attachments, setAttachments] = useState<AttachmentResponse[]>([]);
  const [deliveries, setDeliveries] = useState<DeliveryResponse[]>([]);
  const [recipientTitles, setRecipientTitles] = useState<Record<string, string>>({});
  const [comments, setComments] = useState<LetterCommentResponse[]>([]);
  const [commentTitles, setCommentTitles] = useState<Record<string, string>>({});
  const [newComment, setNewComment] = useState("");
  const [editingComment, setEditingComment] = useState<string | null>(null);
  const [editCommentText, setEditCommentText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [dispatching, setDispatching] = useState(false);
  const [recipients, setRecipients] = useState<string[]>([]);
  const [cc, setCc] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [customizing, setCustomizing] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editSubject, setEditSubject] = useState("");
  const [editBody, setEditBody] = useState("");
  const [overlay, setOverlay] = useState<CanvasElement[]>([]);
  const [backdrop, setBackdrop] = useState<CanvasElement[]>([]);
  const overlayEditorRef = useRef<CanvasEditorHandle>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const toast = useToast();

  const reload = useCallback(() => {
    api.get<LetterResponse>(`/api/v2/letters/${id}`).then(setLetter).catch(showError);
    api.get<ActionResponse[]>(`/api/v2/letters/${id}/history`).then(setHistory).catch(() => {});
    api
      .get<AttachmentResponse[]>(`/api/v2/letters/${id}/attachments`)
      .then(setAttachments)
      .catch(() => {});
    api
      .get<DeliveryResponse[]>(`/api/v2/deliveries/by-letter/${id}`)
      .then(async (rows) => {
        setDeliveries(rows);
        const titles: Record<string, string> = {};
        await Promise.all(
          rows.map(async (row) => {
            try {
              const position = await api.get<{ title: string }>(
                `/api/v2/identity/positions/${row.recipientPositionId}`,
              );
              titles[row.recipientPositionId] = position.title;
            } catch {
              titles[row.recipientPositionId] = row.recipientPositionId.slice(0, 8) + "…";
            }
          }),
        );
        setRecipientTitles(titles);
      })
      .catch(() => {});
    api
      .get<LetterCommentResponse[]>(`/api/v2/letters/${id}/comments`)
      .then(async (rows) => {
        setComments(rows);
        const titles: Record<string, string> = {};
        await Promise.all(
          Array.from(new Set(rows.map((row) => row.authorPositionId))).map(async (positionId) => {
            try {
              const position = await api.get<{ title: string }>(
                `/api/v2/identity/positions/${positionId}`,
              );
              titles[positionId] = position.title;
            } catch {
              titles[positionId] = positionId.slice(0, 8) + "…";
            }
          }),
        );
        setCommentTitles(titles);
      })
      .catch(() => {});
  }, [id]);

  const postComment = () =>
    act(async () => {
      await api.post(`/api/v2/letters/${id}/comments`, { comment: newComment });
      setNewComment("");
    }, "Comment posted");

  const saveComment = () =>
    act(async () => {
      await api.put(`/api/v2/letter-comments/${editingComment}`, { comment: editCommentText });
      setEditingComment(null);
    }, "Comment updated");

  useEffect(reload, [reload]);

  function showError(e: unknown) {
    setError(e instanceof ApiError ? e.message : "Request failed");
  }

  const act = async (fn: () => Promise<unknown>, successMessage?: string) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
      if (successMessage) toast.success(successMessage);
      reload();
    } catch (e) {
      showError(e);
    } finally {
      setBusy(false);
    }
  };

  const submit = () => act(() => api.post("/api/v2/approvals/submit", { letterId: id }), "Submitted — waiting on the first approver");

  const openEdit = () => {
    setEditSubject(letter?.subject ?? "");
    setEditBody(letter?.body ?? "");
    setEditing(true);
  };

  const saveContent = () =>
    act(async () => {
      await api.put(`/api/v2/letters/${id}/content`, { subject: editSubject, body: editBody });
      setEditing(false);
    });

  const markUrgent = () => act(() => api.patch(`/api/v2/letters/${id}/urgent`));

  const markConfidential = () =>
    act(() => api.patch(`/api/v2/letters/${id}/confidential`), "Marked confidential");

  const lockLetter = () =>
    act(() => api.patch(`/api/v2/letters/${id}/lock`), "Letter locked against edits");

  const dispatch = () =>
    act(async () => {
      await api.patch(`/api/v2/letters/${id}/dispatch`, {
        recipientPositionIds: recipients,
        ccPositionIds: cc,
      });
      setDispatching(false);
    }, "Dispatched — reference number assigned");

  const confirmAttachment = "Attachment uploaded";

  const uploadAttachment = async (file: File) => {
    setBusy(true);
    setError(null);
    try {
      const ticket = await api.post<AttachmentResponse>(`/api/v2/letters/${id}/attachments`, {
        fileName: file.name,
        contentType: file.type || "application/octet-stream",
        sizeBytes: file.size,
      });
      if (!ticket.uploadUrl) throw new Error("No upload URL issued");
      const put = await fetch(ticket.uploadUrl, {
        method: "PUT",
        body: file,
        headers: { "Content-Type": file.type || "application/octet-stream" },
      });
      if (!put.ok) throw new Error(`Storage upload failed (${put.status})`);
      await api.patch(`/api/v2/attachments/${ticket.id}/uploaded`);
      toast.success(confirmAttachment);
      reload();
    } catch (e) {
      showError(e);
    } finally {
      setBusy(false);
    }
  };

  const openCustomize = async () => {
    if (!letter) return;
    const rawOverlay = letter.attributes?.canvasOverlay;
    setOverlay(Array.isArray(rawOverlay) ? (rawOverlay as CanvasElement[]) : []);
    try {
      const template = await api.get<{ layout: string } | null>(
        `/api/v2/letter-templates/effective?departmentId=${letter.departmentId}`,
      );
      setBackdrop(template ? parseLayout(template.layout).elements : []);
    } catch {
      setBackdrop([]);
    }
    setCustomizing(true);
  };

  const saveOverlay = () =>
    act(async () => {
      await api.put(`/api/v2/letters/${id}/attributes`, {
        ...(letter?.attributes ?? {}),
        canvasOverlay: overlay,
      });
    }, "Layout saved — the official PDF will include it");

  const placeAsset = (asset: AssetInfo) => {
    if (!asset.downloadUrl) return;
    setOverlay((prev) => [
      ...prev,
      {
        id: newId(),
        type: "image",
        x: PAGE_WIDTH / 2 - 75,
        y: 600,
        rotation: 0,
        width: 150,
        height: 90,
        assetId: asset.id,
        src: asset.downloadUrl!,
      },
    ]);
  };

  const exportCustomPdf = async () => {
    if (!previewRef.current) return;
    setBusy(true);
    try {
      const base = await snapshotElement(previewRef.current);
      const overlayPng = overlayEditorRef.current?.toDataURL(3);
      await exportPdfFromImages(
        overlayPng ? [base, overlayPng] : [base],
        `letter-${letter?.referenceNumber ?? id}.pdf`,
      );
    } catch {
      setError("Export failed — an image may block cross-origin rendering");
    } finally {
      setBusy(false);
    }
  };

  const openPdf = async () => {
    const session = loadSession();
    if (!session) return;
    const response = await fetch(`${API_BASE}/api/v2/letters/${id}/pdf`, {
      headers: {
        Authorization: `Bearer ${session.token}`,
        "x-tenant-id": session.tenantId,
        ...(session.actorId ? { "x-current-position-id": session.actorId } : {}),
      },
    });
    if (!response.ok) {
      setError("Could not render the PDF");
      return;
    }
    const url = URL.createObjectURL(await response.blob());
    window.open(url, "_blank");
  };

  if (!letter) {
    return <p className="py-10 text-center text-sm text-slate-400">{error ?? "Loading…"}</p>;
  }

  const canSubmit = letter.status === "DRAFT" || letter.status === "RETURNED_FOR_ADJUSTMENT";
  const canDispatch = letter.status === "APPROVED";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            {letter.subject || "(no subject)"}
          </h1>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-soft">
            <StatusBadge status={letter.status} />
            <span>{letter.letterType}</span>
            {letter.referenceNumber && (
              <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-ink">
                {letter.referenceNumber}
              </span>
            )}
            {letter.dispatchedAtEthiopian && <span>{letter.dispatchedAtEthiopian}</span>}
            {letter.confidential && (
              <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">
                <EyeOff size={11} /> CONFIDENTIAL
              </span>
            )}
            {letter.locked && (
              <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
                <Lock size={11} /> LOCKED
              </span>
            )}
            {letter.status === "DISPATCHED" && (
              <Link
                href={`/verify?id=${letter.id}`}
                className="inline-flex items-center gap-1 text-xs font-medium text-primary-700 hover:underline"
              >
                <BadgeCheck size={13} /> Verify authenticity
              </Link>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={openPdf}>
            <span className="flex items-center gap-1.5">
              <FileText size={15} /> PDF
            </span>
          </Button>
          <Button variant="secondary" onClick={openCustomize}>
            <span className="flex items-center gap-1.5">
              <Paintbrush size={15} /> Customize
            </span>
          </Button>
          {canSubmit && (
            <>
              <Button variant="secondary" onClick={openEdit} disabled={busy}>
                <span className="flex items-center gap-1.5">
                  <Pencil size={15} /> Edit
                </span>
              </Button>
              <Button onClick={submit} disabled={busy}>
                <span className="flex items-center gap-1.5">
                  <Send size={15} /> Submit for approval
                </span>
              </Button>
            </>
          )}
          {!letter.urgent && letter.status !== "DISPATCHED" && (
            <Button variant="ghost" onClick={markUrgent} disabled={busy} title="Mark urgent">
              <Flame size={15} className="text-rose-500" />
            </Button>
          )}
          {!letter.confidential && (
            <Button variant="ghost" onClick={markConfidential} disabled={busy} title="Mark confidential">
              <EyeOff size={15} className="text-amber-600" />
            </Button>
          )}
          {!letter.locked && letter.status === "DISPATCHED" && (
            <Button variant="ghost" onClick={lockLetter} disabled={busy} title="Lock against edits">
              <Lock size={15} className="text-slate-500" />
            </Button>
          )}
          {canDispatch && (
            <Button onClick={() => setDispatching(true)} disabled={busy}>
              <span className="flex items-center gap-1.5">
                <Truck size={15} /> Dispatch
              </span>
            </Button>
          )}
        </div>
      </div>
      <ErrorNote message={error} />

      <Card title="Content">
        <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700">
          {letter.body || "(empty)"}
        </p>
      </Card>

      {deliveries.length > 0 && (
        <Card title="Recipients & delivery status">
          <ul className="divide-y divide-slate-100">
            {deliveries.map((delivery) => (
              <li key={delivery.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                <span className="flex items-center gap-2">
                  <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
                    {delivery.channel}
                  </span>
                  <Link
                    href={`/identity/positions/${delivery.recipientPositionId}`}
                    className="font-medium text-ink hover:text-primary-700 hover:underline"
                  >
                    {recipientTitles[delivery.recipientPositionId] ?? "…"}
                  </Link>
                  {delivery.remark && (
                    <span className="text-xs text-slate-400">“{delivery.remark}”</span>
                  )}
                </span>
                <span className="flex items-center gap-3">
                  <span className="text-xs text-slate-400">{formatDate(delivery.respondedAt ?? delivery.createdAt)}</span>
                  <StatusBadge status={delivery.status} />
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Card title={`Discussion (${comments.length})`}>
        {comments.length === 0 && (
          <p className="pb-4 text-center text-sm text-slate-400">
            No comments yet — start the discussion around this letter.
          </p>
        )}
        <ul className="mb-4 space-y-4">
          {comments.map((comment) => {
            const mine = comment.authorActorId === loadSession()?.actorId;
            return (
              <li key={comment.id} className="flex gap-3 text-sm">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-50 text-xs font-semibold text-primary-700">
                  {(commentTitles[comment.authorPositionId] ?? "?").charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-ink">
                      {commentTitles[comment.authorPositionId] ?? "…"}
                    </span>
                    <span className="text-xs text-slate-400">
                      {comment.createdAtEthiopian ?? formatDate(comment.createdAt)}
                      {comment.updatedAt !== comment.createdAt && " · edited"}
                    </span>
                    {mine && editingComment !== comment.id && (
                      <button
                        className="text-xs font-medium text-primary-700 hover:underline"
                        onClick={() => {
                          setEditingComment(comment.id);
                          setEditCommentText(comment.comment);
                        }}
                      >
                        Edit
                      </button>
                    )}
                  </p>
                  {editingComment === comment.id ? (
                    <div className="mt-1.5 space-y-2">
                      <textarea
                        className="w-full rounded-lg border border-outline bg-white px-3 py-2 text-sm shadow-sm outline-none focus:border-primary-500 focus:shadow-glow"
                        rows={3}
                        value={editCommentText}
                        onChange={(e) => setEditCommentText(e.target.value)}
                      />
                      <div className="flex gap-2">
                        <Button onClick={saveComment} disabled={busy || !editCommentText.trim()}>
                          Save comment
                        </Button>
                        <Button variant="ghost" onClick={() => setEditingComment(null)}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-1 whitespace-pre-wrap leading-6 text-ink-soft">
                      {comment.comment}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
        <div className="flex items-end gap-2">
          <textarea
            className="min-h-[42px] flex-1 rounded-lg border border-outline bg-white px-3 py-2 text-sm shadow-sm outline-none placeholder:text-slate-400 focus:border-primary-500 focus:shadow-glow"
            rows={2}
            placeholder="Write a comment for the people reviewing this letter…"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
          />
          <Button onClick={postComment} disabled={busy || !newComment.trim()}>
            Comment
          </Button>
        </div>
      </Card>

      {customizing && (
        <Card
          title="Customize layout (signatures, seals, stamps placed on this letter)"
          actions={
            <>
              <Button onClick={saveOverlay} disabled={busy}>
                <span className="flex items-center gap-1.5">
                  <Save size={14} /> Save
                </span>
              </Button>
              <Button variant="secondary" onClick={exportCustomPdf} disabled={busy}>
                <span className="flex items-center gap-1.5">
                  <FileDown size={14} /> Export PDF
                </span>
              </Button>
              <Button variant="ghost" onClick={() => setCustomizing(false)}>
                Close
              </Button>
            </>
          }
        >
          <div className="flex gap-4">
            <CanvasEditor
              ref={overlayEditorRef}
              elements={overlay}
              onChange={setOverlay}
              backdrop={backdrop}
              background="transparent"
              scale={0.75}
            />
            <aside className="w-52 shrink-0">
              <AssetLibrary onPick={placeAsset} />
            </aside>
          </div>
        </Card>
      )}

      {/* Offscreen letter spread used by html2canvas for the custom PDF export. */}
      <div
        ref={previewRef}
        style={{ position: "fixed", left: -9999, top: 0, width: 595, height: 842 }}
        className="bg-white p-10 text-slate-900"
      >
        <div className="flex justify-between border-b border-slate-800 pb-3 text-xs">
          <span className="font-bold">{letter.referenceNumber ?? ""}</span>
          <span>{letter.dispatchedAtEthiopian ?? ""}</span>
        </div>
        <h2 className="mt-8 text-center text-base font-bold">{letter.subject}</h2>
        <p className="mt-6 whitespace-pre-wrap text-sm leading-6">{letter.body}</p>
      </div>

      <Card
        title="Attachments"
        actions={
          <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-outline bg-white px-3.5 text-sm font-medium text-ink shadow-sm transition-all hover:border-slate-300 hover:bg-slate-50">
            <span className="flex items-center gap-1.5">
              <Paperclip size={14} /> Add file
            </span>
            <input
              type="file"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && uploadAttachment(e.target.files[0])}
            />
          </label>
        }
      >
        {attachments.length === 0 && <EmptyState message="No attachments." />}
        <ul className="space-y-2">
          {attachments.map((attachment) => (
            <li
              key={attachment.id}
              className="flex items-center justify-between rounded-lg border border-outline bg-white px-3.5 py-2.5 text-sm transition-colors hover:border-slate-300"
            >
              <span className="flex items-center gap-2 text-ink">
                <Paperclip size={14} className="text-slate-400" />
                {attachment.fileName}
                <span className="text-xs text-slate-400">
                  {(attachment.sizeBytes / 1024).toFixed(1)} KB
                </span>
                <StatusBadge status={attachment.status} />
              </span>
              {attachment.downloadUrl && (
                <a
                  href={attachment.downloadUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-medium text-primary-600 hover:underline"
                >
                  Download
                </a>
              )}
            </li>
          ))}
        </ul>
      </Card>

      <Card title="History">
        {history.length === 0 && <EmptyState message="No actions yet." />}
        <ol className="relative ml-1.5 space-y-5 border-l border-slate-200 pl-6">
          {history.map((action) => (
            <li key={action.id} className="relative text-sm">
              <span className="absolute -left-[31px] top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-primary-500 shadow-sm" />
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={action.action} />
                <span className="text-xs text-slate-400">
                  {formatDate(action.createdAt)}
                  {action.createdAtEthiopian && ` · ${action.createdAtEthiopian}`}
                </span>
              </div>
              {action.remark && <p className="mt-1.5 leading-6 text-ink-soft">{action.remark}</p>}
            </li>
          ))}
        </ol>
      </Card>

      {editing && (
        <Modal title="Edit letter" onClose={() => setEditing(false)}>
          <div className="space-y-4">
            <Input
              label="Subject"
              value={editSubject}
              onChange={(e) => setEditSubject(e.target.value)}
            />
            <TextArea
              label="Body"
              rows={10}
              value={editBody}
              onChange={(e) => setEditBody(e.target.value)}
            />
            <ErrorNote message={error} />
            <Button className="w-full" onClick={saveContent} disabled={busy}>
              {busy ? "Saving…" : "Save changes"}
            </Button>
          </div>
        </Modal>
      )}

      {dispatching && (
        <Modal title="Dispatch letter" onClose={() => setDispatching(false)}>
          <div className="space-y-4">
            <div>
              <p className="mb-1.5 text-xs font-medium text-ink-soft">Recipients (for action)</p>
              <PositionPicker multi selected={recipients} onChange={(ids) => setRecipients(ids)} />
            </div>
            <div>
              <p className="mb-1.5 text-xs font-medium text-ink-soft">CC (for information)</p>
              <PositionPicker multi selected={cc} onChange={(ids) => setCc(ids)} />
            </div>
            <ErrorNote message={error} />
            <Button className="w-full" onClick={dispatch} disabled={busy}>
              {busy ? "Dispatching…" : "Dispatch with reference number"}
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
