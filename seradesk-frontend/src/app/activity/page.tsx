"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  CheckSquare,
  FileText,
  Mail,
  MessageSquare,
  Send,
  Truck,
  Undo2,
  UserRound,
  XCircle,
} from "lucide-react";
import { api, ApiError, type ActivityEntry } from "@/lib/api";
import {
  Button,
  Card,
  EmptyState,
  ErrorNote,
  ListSkeleton,
  PageTitle,
  Segmented,
  TimeAgo,
} from "@/components/ui";

const SCOPES = ["ALL", "LETTERS", "IDENTITY"] as const;

/** Icon + human label per business event; unknown events still render. */
const EVENT_META: Record<string, { label: string; icon: typeof Mail; tone: string }> = {
  "letters.submitted": { label: "Letter submitted for approval", icon: Send, tone: "bg-amber-50 text-amber-600" },
  "letters.moved": { label: "Letter moved to the next approver", icon: CheckSquare, tone: "bg-sky-50 text-sky-600" },
  "letters.approved": { label: "Letter approved", icon: CheckSquare, tone: "bg-emerald-50 text-emerald-600" },
  "letters.returned": { label: "Letter returned for adjustment", icon: Undo2, tone: "bg-orange-50 text-orange-600" },
  "letters.rejected": { label: "Letter rejected", icon: XCircle, tone: "bg-rose-50 text-rose-600" },
  "letters.dispatched": { label: "Letter dispatched with a reference number", icon: Truck, tone: "bg-primary-50 text-primary-600" },
  "letters.delivered": { label: "Letter delivered to a position", icon: Mail, tone: "bg-primary-50 text-primary-600" },
  "letters.delivery.responded": { label: "Delivery accepted or rejected", icon: Mail, tone: "bg-sky-50 text-sky-600" },
  "letters.delivery.reassigned": { label: "Letter reassigned down the line", icon: Mail, tone: "bg-sky-50 text-sky-600" },
  "letters.escalated": { label: "Letter escalated past its SLA", icon: Activity, tone: "bg-rose-50 text-rose-600" },
  "letters.commented": { label: "Comment added to a letter", icon: MessageSquare, tone: "bg-violet-50 text-violet-600" },
  "identity.delegation.created": { label: "Position delegated", icon: UserRound, tone: "bg-amber-50 text-amber-600" },
  "identity.delegation.accepted": { label: "Delegation accepted", icon: UserRound, tone: "bg-emerald-50 text-emerald-600" },
  "identity.position.assigned": { label: "Employee assigned to a position", icon: UserRound, tone: "bg-primary-50 text-primary-600" },
};

function letterIdOf(entry: ActivityEntry): string | null {
  if (entry.aggregateType === "OfficialLetter" && entry.aggregateId) return entry.aggregateId;
  try {
    const payload = JSON.parse(entry.payload) as { letterId?: string };
    return payload.letterId ?? null;
  } catch {
    return null;
  }
}

export default function ActivityPage() {
  const [entries, setEntries] = useState<ActivityEntry[] | null>(null);
  const [scope, setScope] = useState<(typeof SCOPES)[number]>("ALL");
  const [limit, setLimit] = useState(50);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(() => {
    const prefix = scope === "ALL" ? "" : `&eventPrefix=${scope.toLowerCase()}.`;
    api
      .get<ActivityEntry[]>(`/api/v2/activity?limit=${limit}${prefix}`)
      .then(setEntries)
      .catch((e) => setError(e instanceof ApiError ? e.message : "Failed to load the activity feed"));
  }, [scope, limit]);

  useEffect(() => {
    setEntries(null);
    reload();
  }, [reload]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <PageTitle>Activity</PageTitle>
          <p className="mt-1 text-sm text-ink-soft">
            The business-level trail of everything that happened in this workspace, straight from
            the event outbox.
          </p>
        </div>
        <Segmented options={SCOPES} value={scope} onChange={setScope} />
      </div>
      <ErrorNote message={error} />

      <Card>
        {entries === null && <ListSkeleton rows={8} />}
        {entries?.length === 0 && <EmptyState message="Nothing has happened yet." />}
        <ol className="relative ml-1.5 space-y-5 border-l border-slate-200 pl-6">
          {entries?.map((entry) => {
            const meta = EVENT_META[entry.eventName];
            const Icon = meta?.icon ?? FileText;
            const letterId = letterIdOf(entry);
            return (
              <li key={entry.id} className="relative">
                <span
                  className={`absolute -left-[38px] flex h-6 w-6 items-center justify-center rounded-full border-2 border-white shadow-sm ${
                    meta?.tone ?? "bg-slate-100 text-slate-500"
                  }`}
                >
                  <Icon size={12} />
                </span>
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span>
                    <span className="font-medium text-ink">{meta?.label ?? entry.eventName}</span>
                    <span className="ml-2 rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-500">
                      {entry.eventName}
                    </span>
                  </span>
                  <span className="flex items-center gap-3 text-xs text-slate-400">
                    {letterId && (
                      <Link
                        href={`/letters/${letterId}`}
                        className="font-medium text-primary-700 hover:underline"
                      >
                        Open letter
                      </Link>
                    )}
                    <TimeAgo iso={entry.createdAt} />
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
        {entries !== null && entries.length >= limit && (
          <div className="mt-5 text-center">
            <Button variant="secondary" onClick={() => setLimit((l) => Math.min(l + 50, 200))}>
              Load more
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
