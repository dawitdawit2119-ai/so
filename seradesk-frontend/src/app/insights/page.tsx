"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { api, type DeliveryResponse, type LetterResponse } from "@/lib/api";
import { Card, EmptyState, ListSkeleton, PageTitle, StatusBadge, TimeAgo } from "@/components/ui";

const STATUS_COLORS: Record<string, string> = {
  DRAFT: "#94a3b8",
  SUBMITTED: "#f59e0b",
  APPROVED: "#10b981",
  DISPATCHED: "#14b8a6",
  RETURNED_FOR_ADJUSTMENT: "#f97316",
  REJECTED: "#f43f5e",
};

function BarRow({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="w-44 shrink-0 truncate text-ink-soft">{label.replaceAll("_", " ")}</span>
      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${max === 0 ? 0 : (value / max) * 100}%`, backgroundColor: color }}
        />
      </div>
      <span className="w-8 text-right font-medium text-ink">{value}</span>
    </div>
  );
}

/** Last-8-weeks letter volume as a simple SVG column chart. */
function VolumeChart({ letters }: { letters: LetterResponse[] }) {
  const weeks = useMemo(() => {
    const now = Date.now();
    const buckets = Array.from({ length: 8 }, (_, i) => ({
      start: now - (8 - i) * 7 * 86400_000,
      end: now - (7 - i) * 7 * 86400_000,
      count: 0,
    }));
    for (const letter of letters) {
      const t = new Date(letter.createdAt).getTime();
      const bucket = buckets.find((b) => t >= b.start && t < b.end);
      if (bucket) bucket.count += 1;
    }
    return buckets;
  }, [letters]);

  const max = Math.max(1, ...weeks.map((w) => w.count));
  const width = 480;
  const height = 140;
  const barWidth = width / weeks.length - 14;

  return (
    <svg viewBox={`0 0 ${width} ${height + 22}`} className="w-full">
      {weeks.map((week, i) => {
        const h = (week.count / max) * (height - 10);
        const x = i * (width / weeks.length) + 7;
        return (
          <g key={i}>
            <rect
              x={x}
              y={height - h}
              width={barWidth}
              height={h}
              rx={5}
              fill={week.count > 0 ? "#14b8a6" : "#e2e8f0"}
              opacity={week.count > 0 ? 0.85 : 1}
            />
            <text
              x={x + barWidth / 2}
              y={height - h - 6}
              textAnchor="middle"
              className="fill-slate-500"
              fontSize={11}
              fontWeight={600}
            >
              {week.count > 0 ? week.count : ""}
            </text>
            <text
              x={x + barWidth / 2}
              y={height + 15}
              textAnchor="middle"
              className="fill-slate-400"
              fontSize={10}
            >
              {new Date(week.start).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default function InsightsPage() {
  const [letters, setLetters] = useState<LetterResponse[] | null>(null);
  const [inbox, setInbox] = useState<DeliveryResponse[]>([]);
  const [queueCount, setQueueCount] = useState(0);

  useEffect(() => {
    api.get<LetterResponse[]>("/api/v2/letters/mine").then(setLetters).catch(() => setLetters([]));
    api.get<DeliveryResponse[]>("/api/v2/deliveries/my-inbox").then(setInbox).catch(() => {});
    api.get<unknown[]>("/api/v2/approvals/my-queue").then((q) => setQueueCount(q.length)).catch(() => {});
  }, []);

  const stats = useMemo(() => {
    if (!letters) return null;
    const byStatus = new Map<string, number>();
    const byType = new Map<string, number>();
    let urgent = 0;
    let totalTurnaroundMs = 0;
    let turnaroundCount = 0;
    for (const letter of letters) {
      byStatus.set(letter.status, (byStatus.get(letter.status) ?? 0) + 1);
      byType.set(letter.letterType, (byType.get(letter.letterType) ?? 0) + 1);
      if (letter.urgent) urgent += 1;
      if (letter.submittedAt && letter.dispatchedAt) {
        totalTurnaroundMs +=
          new Date(letter.dispatchedAt).getTime() - new Date(letter.submittedAt).getTime();
        turnaroundCount += 1;
      }
    }
    return {
      byStatus: Array.from(byStatus.entries()).sort((a, b) => b[1] - a[1]),
      byType: Array.from(byType.entries()).sort((a, b) => b[1] - a[1]),
      urgent,
      avgTurnaroundHours: turnaroundCount
        ? totalTurnaroundMs / turnaroundCount / 3600_000
        : null,
      dispatched: byStatus.get("DISPATCHED") ?? 0,
    };
  }, [letters]);

  const pendingInbox = inbox.filter((d) => d.status === "PENDING" || d.status === "SEEN").length;
  const maxStatus = Math.max(1, ...(stats?.byStatus.map(([, v]) => v) ?? [1]));
  const maxType = Math.max(1, ...(stats?.byType.map(([, v]) => v) ?? [1]));

  const tiles = [
    { label: "Letters authored", value: letters?.length },
    { label: "Dispatched", value: stats?.dispatched },
    { label: "Marked urgent", value: stats?.urgent },
    { label: "Waiting on me", value: letters ? queueCount + pendingInbox : undefined },
  ];

  return (
    <div className="space-y-6">
      <div>
        <PageTitle>Insights</PageTitle>
        <p className="mt-1 text-sm text-ink-soft">
          Live figures computed from your letters, approvals, and inbox.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map(({ label, value }) => (
          <div key={label} className="rounded-xl border border-outline bg-white p-5 shadow-card">
            <p className="text-[28px] font-semibold tracking-tight text-ink">
              {value === undefined ? "…" : value}
            </p>
            <p className="mt-0.5 text-[13px] text-ink-soft">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Weekly letter volume (last 8 weeks)">
          {letters === null ? <ListSkeleton rows={3} /> : <VolumeChart letters={letters} />}
        </Card>
        <Card title="Approval turnaround">
          {letters === null && <ListSkeleton rows={3} />}
          {letters !== null && (
            <div className="flex h-full flex-col justify-center gap-2 py-4 text-center">
              <p className="text-4xl font-semibold tracking-tight text-ink">
                {stats?.avgTurnaroundHours == null
                  ? "—"
                  : stats.avgTurnaroundHours < 1
                    ? `${Math.round(stats.avgTurnaroundHours * 60)}m`
                    : `${stats.avgTurnaroundHours.toFixed(1)}h`}
              </p>
              <p className="text-sm text-ink-soft">
                average from submission to dispatch
                {stats?.avgTurnaroundHours == null && " — no dispatched letters yet"}
              </p>
            </div>
          )}
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Letters by status">
          {letters === null && <ListSkeleton rows={4} />}
          {stats?.byStatus.length === 0 && <EmptyState message="No letters yet." />}
          <div className="space-y-3">
            {stats?.byStatus.map(([status, count]) => (
              <BarRow
                key={status}
                label={status}
                value={count}
                max={maxStatus}
                color={STATUS_COLORS[status] ?? "#94a3b8"}
              />
            ))}
          </div>
        </Card>
        <Card title="Letters by type">
          {letters === null && <ListSkeleton rows={4} />}
          {stats?.byType.length === 0 && <EmptyState message="No letters yet." />}
          <div className="space-y-3">
            {stats?.byType.map(([type, count]) => (
              <BarRow key={type} label={type} value={count} max={maxType} color="#0ea5e9" />
            ))}
          </div>
        </Card>
      </div>

      <Card title="Latest letters">
        {letters === null && <ListSkeleton rows={3} />}
        {letters?.length === 0 && <EmptyState message="Nothing authored yet." />}
        <ul className="divide-y divide-slate-100">
          {letters?.slice(0, 6).map((letter) => (
            <li key={letter.id} className="flex items-center justify-between py-2.5 text-sm">
              <Link
                href={`/letters/${letter.id}`}
                className="font-medium text-ink hover:text-primary-700 hover:underline"
              >
                {letter.subject || "(no subject)"}
              </Link>
              <span className="flex items-center gap-3">
                <span className="text-xs text-slate-400">
                  <TimeAgo iso={letter.createdAt} />
                </span>
                <StatusBadge status={letter.status} />
              </span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
