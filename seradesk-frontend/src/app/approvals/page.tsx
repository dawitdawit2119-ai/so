"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { api, ApiError, type FlowResponse, type LetterResponse } from "@/lib/api";
import { Button, Card, EmptyState, ErrorNote, ListSkeleton, Modal, PageTitle, TextArea, TimeAgo } from "@/components/ui";
import { useToast } from "@/lib/toast";

interface QueueItem {
  flow: FlowResponse;
  letter: LetterResponse | null;
}

export default function ApprovalsPage() {
  const [items, setItems] = useState<QueueItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [deciding, setDeciding] = useState<{ flowId: string; action: string } | null>(null);
  const [remark, setRemark] = useState("");
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  const reload = useCallback(async () => {
    try {
      const flows = await api.get<FlowResponse[]>("/api/v2/approvals/my-queue");
      const withLetters = await Promise.all(
        flows.map(async (flow) => {
          try {
            const letter = await api.get<LetterResponse>(`/api/v2/letters/${flow.letterId}`);
            return { flow, letter };
          } catch {
            return { flow, letter: null };
          }
        }),
      );
      setItems(withLetters);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Failed to load the approval queue");
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const decide = async () => {
    if (!deciding) return;
    setBusy(true);
    setError(null);
    try {
      await api.post(`/api/v2/approvals/${deciding.flowId}/decision`, {
        action: deciding.action,
        remark: remark || null,
      });
      toast.success(
        deciding.action === "APPROVE"
          ? "Approved — the letter moved on"
          : deciding.action === "REJECT"
            ? "Letter rejected"
            : "Letter returned to its author",
      );
      setDeciding(null);
      setRemark("");
      reload();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Decision failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <PageTitle>Waiting for my approval</PageTitle>
        <p className="mt-1 text-sm text-ink-soft">
          Letters routed to your position through the reporting line.
        </p>
      </div>
      <ErrorNote message={error} />
      <Card>
        {items === null && <ListSkeleton rows={4} />}
        {items?.length === 0 && <EmptyState message="Nothing is waiting on you. Well done." />}
        <ul className="divide-y divide-slate-100">
          {items?.map(({ flow, letter }) => (
            <li key={flow.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div>
                <Link
                  href={`/letters/${flow.letterId}`}
                  className="text-sm font-medium text-ink hover:text-primary-700 hover:underline"
                >
                  {letter?.subject || flow.letterId}
                </Link>
                <p className="mt-0.5 text-xs text-slate-400">
                  {letter?.letterType} · waiting <TimeAgo iso={flow.createdAt} />
                  {letter?.urgent && (
                    <span className="ml-2 rounded-md bg-rose-50 px-1.5 py-0.5 text-[10px] font-semibold text-rose-600">
                      URGENT
                    </span>
                  )}
                </p>
              </div>
              <div className="flex gap-2">
                <Button onClick={() => setDeciding({ flowId: flow.id, action: "APPROVE" })}>
                  Approve
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => setDeciding({ flowId: flow.id, action: "RETURN_FOR_ADJUSTMENT" })}
                >
                  Return
                </Button>
                <Button
                  variant="danger"
                  onClick={() => setDeciding({ flowId: flow.id, action: "REJECT" })}
                >
                  Reject
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </Card>

      {deciding && (
        <Modal
          title={`Confirm: ${deciding.action.replaceAll("_", " ").toLowerCase()}`}
          onClose={() => setDeciding(null)}
        >
          <div className="space-y-4">
            <TextArea
              label="Remark (optional for approve, expected otherwise)"
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
            />
            <ErrorNote message={error} />
            <Button className="w-full" onClick={decide} disabled={busy}>
              {busy ? "Working…" : "Confirm"}
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
