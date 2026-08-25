"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { api, ApiError, type ComplaintResponse } from "@/lib/api";
import {
  Button,
  Card,
  EmptyState,
  ErrorNote,
  Modal,
  StatusBadge,
  TextArea,
  formatDate,
  ConfirmDialog,
} from "@/components/ui";
import { useToast } from "@/lib/toast";

const STATUSES = ["SUBMITTED", "IN_REVIEW", "RESOLVED", "DISMISSED"] as const;

export default function ComplaintsPage() {
  const [status, setStatus] = useState<(typeof STATUSES)[number]>("SUBMITTED");
  const [rows, setRows] = useState<ComplaintResponse[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [closing, setClosing] = useState<{ id: string; action: "resolve" | "dismiss" } | null>(null);
  const [remark, setRemark] = useState("");
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  const reload = useCallback(() => {
    api
      .get<ComplaintResponse[]>(`/api/v2/complaints?status=${status}`)
      .then(setRows)
      .catch((e) =>
        setError(
          e instanceof ApiError && e.code === "permission_required"
            ? "You need the complaints.handle permission to see the staff queue."
            : e instanceof ApiError
              ? e.message
              : "Failed to load complaints",
        ),
      );
  }, [status]);

  useEffect(() => {
    setRows(null);
    reload();
  }, [reload]);

  const act = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
      toast.success("Done");
      setClosing(null);
      setRemark("");
      reload();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Action failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[22px] font-normal text-ink">Complaints</h1>
        <div className="flex items-center gap-3">
          <Link href="/complaints/submit" className="text-sm text-primary-600 hover:underline">
            Public submission form ↗
          </Link>
          <div className="flex rounded-lg border border-slate-200 bg-white p-0.5">
            {STATUSES.map((s) => (
              <button
                key={s}
                onClick={() => setStatus(s)}
                className={`rounded-md px-3 py-1 text-xs font-semibold ${
                  status === s ? "bg-primary-600 text-white" : "text-slate-500 hover:bg-slate-100"
                }`}
              >
                {s.replaceAll("_", " ")}
              </button>
            ))}
          </div>
        </div>
      </div>
      <ErrorNote message={error} />
      <Card>
        {rows === null && !error && (
          <p className="py-6 text-center text-sm text-slate-400">Loading…</p>
        )}
        {rows?.length === 0 && <EmptyState message={`No ${status.toLowerCase()} complaints.`} />}
        <ul className="divide-y divide-slate-100">
          {rows?.map((row) => (
            <li key={row.id} className="py-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-slate-700">
                    <span className="mr-2 font-mono text-xs text-slate-400">{row.trackingCode}</span>
                    {row.subject}
                  </p>
                  <p className="mt-1 max-w-2xl text-sm text-slate-500">{row.description}</p>
                  {row.resolution && (
                    <p className="mt-1 text-sm text-emerald-700">↳ {row.resolution}</p>
                  )}
                  <p className="mt-1 text-xs text-slate-400">{formatDate(row.createdAt)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={row.status} />
                  {row.status === "SUBMITTED" && (
                    <Button
                      variant="secondary"
                      onClick={() => act(() => api.patch(`/api/v2/complaints/${row.id}/start-review`))}
                    >
                      Start review
                    </Button>
                  )}
                  {(row.status === "SUBMITTED" || row.status === "IN_REVIEW") && (
                    <>
                      <Button onClick={() => setClosing({ id: row.id, action: "resolve" })}>
                        Resolve
                      </Button>
                      <Button
                        variant="danger"
                        onClick={() => setClosing({ id: row.id, action: "dismiss" })}
                      >
                        Dismiss
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Card>

      {closing && (
        <Modal
          title={closing.action === "resolve" ? "Resolve complaint" : "Dismiss complaint"}
          onClose={() => setClosing(null)}
        >
          <div className="space-y-4">
            <TextArea
              label={closing.action === "resolve" ? "Resolution note (required)" : "Reason (required)"}
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
            />
            <ErrorNote message={error} />
            <Button
              className="w-full"
              disabled={busy}
              onClick={() =>
                act(() => api.patch(`/api/v2/complaints/${closing.id}/${closing.action}`, { remark }))
              }
            >
              {busy ? "Working…" : "Confirm"}
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
