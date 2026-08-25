"use client";

import { useCallback, useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { PositionPicker } from "@/components/PositionPicker";
import {
  Button,
  Card,
  EmptyState,
  ErrorNote,
  Input,
  Modal,
  PageTitle,
  StatusBadge,
  TextArea,
  formatDate,
  ListSkeleton,
} from "@/components/ui";
import { useToast } from "@/lib/toast";

interface TicketRow {
  id: string;
  subject: string;
  description: string;
  priority: string;
  status: string;
  assigneePositionId: string | null;
  slaDueAt: string;
  overdue: boolean;
  resolution: string | null;
  createdAt: string;
}

const QUEUE_STATUSES = ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"] as const;

export default function HelpdeskPage() {
  const [tab, setTab] = useState<"my" | "queue">("my");
  const [status, setStatus] = useState<(typeof QUEUE_STATUSES)[number]>("OPEN");
  const [rows, setRows] = useState<TicketRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("NORMAL");
  const [assigning, setAssigning] = useState<TicketRow | null>(null);
  const [assignTo, setAssignTo] = useState<string[]>([]);
  const [resolving, setResolving] = useState<TicketRow | null>(null);
  const [resolution, setResolution] = useState("");
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  const fail = (e: unknown) =>
    setError(
      e instanceof ApiError && e.code === "permission_required"
        ? "You need the helpdesk.handle permission to see the staff queue."
        : e instanceof ApiError
          ? e.message
          : "Request failed",
    );

  const reload = useCallback(() => {
    setError(null);
    const path = tab === "my" ? "/api/v2/helpdesk/tickets/my" : `/api/v2/helpdesk/tickets?status=${status}`;
    api.get<TicketRow[]>(path).then(setRows).catch(fail);
  }, [tab, status]);

  useEffect(() => {
    setRows(null);
    reload();
  }, [reload]);

  const act = async (fn: () => Promise<unknown>, successMessage?: string) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
      if (successMessage) toast.success(successMessage);
      setCreating(false);
      setAssigning(null);
      setResolving(null);
      setResolution("");
      setAssignTo([]);
      reload();
    } catch (e) {
      fail(e);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PageTitle>Helpdesk</PageTitle>
        <div className="flex items-center gap-2">
          <div className="flex rounded-full border border-outline bg-white p-0.5">
            <button
              onClick={() => setTab("my")}
              className={`rounded-full px-4 py-1 text-xs font-medium ${
                tab === "my" ? "bg-primary-600 text-white" : "text-ink-soft hover:bg-black/[.04]"
              }`}
            >
              My tickets
            </button>
            <button
              onClick={() => setTab("queue")}
              className={`rounded-full px-4 py-1 text-xs font-medium ${
                tab === "queue" ? "bg-primary-600 text-white" : "text-ink-soft hover:bg-black/[.04]"
              }`}
            >
              Staff queue
            </button>
          </div>
          {tab === "queue" && (
            <select
              className="h-9 rounded-full border border-outline bg-white px-3 text-sm"
              value={status}
              onChange={(e) => setStatus(e.target.value as (typeof QUEUE_STATUSES)[number])}
            >
              {QUEUE_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          )}
          <Button onClick={() => setCreating(true)}>New ticket</Button>
        </div>
      </div>
      <ErrorNote message={error} />

      <Card>
        {rows === null && !error && (
          <ListSkeleton rows={4} />
        )}
        {rows?.length === 0 && <EmptyState message="No tickets here." />}
        <ul className="divide-y divide-slate-100">
          {rows?.map((ticket) => (
            <li key={ticket.id} className="py-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-ink">
                    {ticket.subject}
                    {ticket.overdue && (
                      <span className="ml-2 rounded-lg bg-red-50 px-2 py-0.5 text-[10px] font-bold text-gred">
                        SLA BREACHED
                      </span>
                    )}
                  </p>
                  <p className="mt-1 max-w-2xl text-sm text-ink-soft">{ticket.description}</p>
                  {ticket.resolution && (
                    <p className="mt-1 text-sm text-ggreen">↳ {ticket.resolution}</p>
                  )}
                  <p className="mt-1 text-xs text-slate-400">
                    {ticket.priority} · due {formatDate(ticket.slaDueAt)} · opened{" "}
                    {formatDate(ticket.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={ticket.status} />
                  {tab === "queue" && ticket.status === "OPEN" && (
                    <>
                      <Button variant="secondary" onClick={() => setAssigning(ticket)}>
                        Assign
                      </Button>
                      <Button
                        variant="secondary"
                        onClick={() => act(() => api.patch(`/api/v2/helpdesk/tickets/${ticket.id}/start`), "Ticket started")}
                      >
                        Start
                      </Button>
                    </>
                  )}
                  {tab === "queue" &&
                    (ticket.status === "OPEN" || ticket.status === "IN_PROGRESS") && (
                      <Button onClick={() => setResolving(ticket)}>Resolve</Button>
                    )}
                  {ticket.status === "RESOLVED" && (
                    <Button
                      variant="ghost"
                      onClick={() => act(() => api.patch(`/api/v2/helpdesk/tickets/${ticket.id}/close`), "Ticket closed")}
                    >
                      Close
                    </Button>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Card>

      {creating && (
        <Modal title="New support ticket" onClose={() => setCreating(false)}>
          <div className="space-y-4">
            <Input label="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} />
            <TextArea
              label="Describe the problem"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <Input
              label="Priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              placeholder="NORMAL, HIGH, URGENT…"
            />
            <ErrorNote message={error} />
            <Button
              className="w-full"
              disabled={busy}
              onClick={() =>
                act(() => api.post("/api/v2/helpdesk/tickets", { subject, description, priority }), "Ticket created — 24h SLA started")
              }
            >
              {busy ? "Creating…" : "Create ticket (24h SLA)"}
            </Button>
          </div>
        </Modal>
      )}

      {assigning && (
        <Modal title={`Assign — ${assigning.subject}`} onClose={() => setAssigning(null)}>
          <div className="space-y-4">
            <PositionPicker selected={assignTo} onChange={(ids) => setAssignTo(ids)} />
            <Button
              className="w-full"
              disabled={busy || assignTo.length === 0}
              onClick={() =>
                act(() =>
                  api.patch(`/api/v2/helpdesk/tickets/${assigning.id}/assign`, {
                    positionId: assignTo[0],
                  }),
                )
              }
            >
              Assign
            </Button>
          </div>
        </Modal>
      )}

      {resolving && (
        <Modal title={`Resolve — ${resolving.subject}`} onClose={() => setResolving(null)}>
          <div className="space-y-4">
            <TextArea
              label="Resolution note (required)"
              value={resolution}
              onChange={(e) => setResolution(e.target.value)}
            />
            <Button
              className="w-full"
              disabled={busy}
              onClick={() =>
                act(() => api.patch(`/api/v2/helpdesk/tickets/${resolving.id}/resolve`, { resolution }), "Ticket resolved")
              }
            >
              Resolve
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
