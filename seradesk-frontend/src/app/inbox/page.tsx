"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { api, ApiError, type DeliveryResponse, type LetterResponse } from "@/lib/api";
import {
  Button,
  Card,
  EmptyState,
  ErrorNote,
  Input,
  Modal,
  StatusBadge,
  TextArea,
  TimeAgo,
  ListSkeleton,
} from "@/components/ui";
import { useToast } from "@/lib/toast";

const CHANNELS = ["ACTION", "CC", "FYI"] as const;

interface InboxItem {
  delivery: DeliveryResponse;
  letter: LetterResponse | null;
}

export default function InboxPage() {
  const [channel, setChannel] = useState<(typeof CHANNELS)[number]>("ACTION");
  const [items, setItems] = useState<InboxItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [responding, setResponding] = useState<{ id: string; decision: string } | null>(null);
  const [reassigning, setReassigning] = useState<string | null>(null);
  const [remark, setRemark] = useState("");
  const [target, setTarget] = useState("");
  const [directReports, setDirectReports] = useState<{ id: string; title: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  const openReassign = async (deliveryId: string) => {
    setReassigning(deliveryId);
    setTarget("");
    try {
      const me = await api.get<{ positionId: string }>("/api/v2/identity/me/actor");
      setDirectReports(
        await api.get<{ id: string; title: string }[]>(
          `/api/v2/identity/positions/${me.positionId}/direct-reports`,
        ),
      );
    } catch {
      setDirectReports([]);
    }
  };

  const reload = useCallback(async () => {
    try {
      const deliveries = await api.get<DeliveryResponse[]>(
        `/api/v2/deliveries/my-inbox?channel=${channel}`,
      );
      const withLetters = await Promise.all(
        deliveries.map(async (delivery) => {
          try {
            const letter = await api.get<LetterResponse>(`/api/v2/letters/${delivery.letterId}`);
            return { delivery, letter };
          } catch {
            return { delivery, letter: null };
          }
        }),
      );
      setItems(withLetters);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Failed to load your inbox");
    }
  }, [channel]);

  useEffect(() => {
    setItems(null);
    reload();
  }, [reload]);

  const act = async (fn: () => Promise<unknown>, successMessage?: string) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
      if (successMessage) toast.success(successMessage);
      setResponding(null);
      setReassigning(null);
      setRemark("");
      setTarget("");
      reload();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Action failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-[22px] font-normal text-ink">Incoming letters</h1>
        <div className="flex rounded-lg border border-slate-200 bg-white p-0.5">
          {CHANNELS.map((c) => (
            <button
              key={c}
              onClick={() => setChannel(c)}
              className={`rounded-md px-3 py-1 text-xs font-semibold ${
                channel === c ? "bg-primary-600 text-white" : "text-slate-500 hover:bg-slate-100"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>
      <ErrorNote message={error} />
      <Card>
        {items === null && <ListSkeleton rows={4} />}
        {items?.length === 0 && <EmptyState message={`No ${channel} deliveries.`} />}
        <ul className="divide-y divide-slate-100">
          {items?.map(({ delivery, letter }) => (
            <li key={delivery.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div>
                <Link
                  href={`/letters/${delivery.letterId}`}
                  className="text-sm font-medium text-primary-700 hover:underline"
                  onClick={() => api.patch(`/api/v2/deliveries/${delivery.id}/seen`).catch(() => {})}
                >
                  {letter?.subject || delivery.letterId}
                </Link>
                <p className="text-xs text-slate-400">
                  {letter?.referenceNumber ?? ""} · received <TimeAgo iso={delivery.createdAt} />
                  {delivery.createdAtEthiopian && ` · ${delivery.createdAtEthiopian}`}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={delivery.status} />
                {(delivery.status === "PENDING" || delivery.status === "SEEN") && (
                  <>
                    <Button onClick={() => setResponding({ id: delivery.id, decision: "ACCEPTED" })}>
                      Accept
                    </Button>
                    <Button
                      variant="danger"
                      onClick={() => setResponding({ id: delivery.id, decision: "REJECTED" })}
                    >
                      Reject
                    </Button>
                    <Button variant="secondary" onClick={() => openReassign(delivery.id)}>
                      Reassign
                    </Button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      </Card>

      {responding && (
        <Modal
          title={responding.decision === "ACCEPTED" ? "Accept delivery" : "Reject delivery"}
          onClose={() => setResponding(null)}
        >
          <div className="space-y-4">
            <TextArea
              label={responding.decision === "REJECTED" ? "Reason (required)" : "Remark (optional)"}
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
            />
            <ErrorNote message={error} />
            <Button
              className="w-full"
              disabled={busy}
              onClick={() =>
                act(
                  () =>
                    api.post(`/api/v2/deliveries/${responding.id}/respond`, {
                      decision: responding.decision,
                      remark: remark || null,
                    }),
                  responding.decision === "ACCEPTED" ? "Delivery accepted" : "Delivery rejected",
                )
              }
            >
              {busy ? "Working…" : "Confirm"}
            </Button>
          </div>
        </Modal>
      )}

      {reassigning && (
        <Modal title="Reassign to a direct report" onClose={() => setReassigning(null)}>
          <div className="space-y-4">
            <label className="block text-sm">
              <span className="mb-1.5 block text-xs font-medium text-ink-soft">
                Direct report to hand this to
              </span>
              <select
                className="h-10 w-full rounded-lg border border-outline bg-white px-3 text-sm"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
              >
                <option value="">Choose a position…</option>
                {directReports.map((position) => (
                  <option key={position.id} value={position.id}>
                    {position.title}
                  </option>
                ))}
              </select>
              {directReports.length === 0 && (
                <span className="mt-1 block text-xs text-slate-400">
                  No positions report to yours.
                </span>
              )}
            </label>
            <TextArea label="Remark (optional)" value={remark} onChange={(e) => setRemark(e.target.value)} />
            <ErrorNote message={error} />
            <Button
              className="w-full"
              disabled={busy}
              onClick={() =>
                act(
                  () =>
                    api.post(`/api/v2/deliveries/${reassigning}/reassign`, {
                      toPositionId: target,
                      remark: remark || null,
                    }),
                  "Letter reassigned",
                )
              }
            >
              {busy ? "Working…" : "Reassign"}
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
