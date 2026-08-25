"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { FileText, Paperclip, Send, Truck } from "lucide-react";
import {
  API_BASE,
  api,
  ApiError,
  loadSession,
  type ActionResponse,
  type AttachmentResponse,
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
  formatDate,
} from "@/components/ui";

export default function LetterDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [letter, setLetter] = useState<LetterResponse | null>(null);
  const [history, setHistory] = useState<ActionResponse[]>([]);
  const [attachments, setAttachments] = useState<AttachmentResponse[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [dispatching, setDispatching] = useState(false);
  const [recipients, setRecipients] = useState("");
  const [cc, setCc] = useState("");
  const [busy, setBusy] = useState(false);

  const reload = useCallback(() => {
    api.get<LetterResponse>(`/api/v2/letters/${id}`).then(setLetter).catch(showError);
    api.get<ActionResponse[]>(`/api/v2/letters/${id}/history`).then(setHistory).catch(() => {});
    api
      .get<AttachmentResponse[]>(`/api/v2/letters/${id}/attachments`)
      .then(setAttachments)
      .catch(() => {});
  }, [id]);

  useEffect(reload, [reload]);

  function showError(e: unknown) {
    setError(e instanceof ApiError ? e.message : "Request failed");
  }

  const act = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
      reload();
    } catch (e) {
      showError(e);
    } finally {
      setBusy(false);
    }
  };

  const submit = () => act(() => api.post("/api/v2/approvals/submit", { letterId: id }));

  const dispatch = () =>
    act(async () => {
      await api.patch(`/api/v2/letters/${id}/dispatch`, {
        recipientPositionIds: recipients.split(",").map((s) => s.trim()).filter(Boolean),
        ccPositionIds: cc.split(",").map((s) => s.trim()).filter(Boolean),
      });
      setDispatching(false);
    });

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
      reload();
    } catch (e) {
      showError(e);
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
          <h1 className="text-xl font-bold text-slate-800">{letter.subject || "(no subject)"}</h1>
          <p className="mt-1 flex items-center gap-3 text-sm text-slate-500">
            <StatusBadge status={letter.status} />
            <span>{letter.letterType}</span>
            {letter.referenceNumber && <span className="font-mono">{letter.referenceNumber}</span>}
            {letter.dispatchedAtEthiopian && <span>{letter.dispatchedAtEthiopian}</span>}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={openPdf}>
            <span className="flex items-center gap-1.5">
              <FileText size={15} /> PDF
            </span>
          </Button>
          {canSubmit && (
            <Button onClick={submit} disabled={busy}>
              <span className="flex items-center gap-1.5">
                <Send size={15} /> Submit for approval
              </span>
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

      <Card
        title="Attachments"
        actions={
          <label className="cursor-pointer rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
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
              className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 text-sm"
            >
              <span className="flex items-center gap-2 text-slate-700">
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
                  className="text-xs font-medium text-indigo-600 hover:underline"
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
        <ol className="space-y-2">
          {history.map((action) => (
            <li key={action.id} className="flex items-start gap-3 text-sm">
              <StatusBadge status={action.action} />
              <div>
                {action.remark && <p className="text-slate-700">{action.remark}</p>}
                <p className="text-xs text-slate-400">
                  {formatDate(action.createdAt)}
                  {action.createdAtEthiopian && ` · ${action.createdAtEthiopian}`}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </Card>

      {dispatching && (
        <Modal title="Dispatch letter" onClose={() => setDispatching(false)}>
          <div className="space-y-4">
            <Input
              label="Recipient position IDs (comma-separated)"
              value={recipients}
              onChange={(e) => setRecipients(e.target.value)}
            />
            <Input
              label="CC position IDs (comma-separated)"
              value={cc}
              onChange={(e) => setCc(e.target.value)}
            />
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
