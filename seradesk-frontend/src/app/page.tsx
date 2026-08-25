"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Bell,
  Building2,
  CheckSquare,
  Inbox,
  LayoutTemplate,
  LineChart,
  Mail,
  PenSquare,
  UsersRound,
} from "lucide-react";
import { api, loadSession, type LetterResponse, type NotificationResponse } from "@/lib/api";
import { Card, ListSkeleton, StatusBadge, TimeAgo } from "@/components/ui";

interface Stats {
  letters: number;
  approvals: number;
  inbox: number;
  unread: number;
}

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentLetters, setRecentLetters] = useState<LetterResponse[] | null>(null);
  const [recentNotifications, setRecentNotifications] = useState<NotificationResponse[]>([]);
  const actorLabel = typeof window !== "undefined" ? loadSession()?.actorLabel : undefined;

  useEffect(() => {
    (async () => {
      try {
        const [letters, queue, inbox, unread, notifications] = await Promise.all([
          api.get<LetterResponse[]>("/api/v2/letters/mine"),
          api.get<unknown[]>("/api/v2/approvals/my-queue"),
          api.get<{ status: string }[]>("/api/v2/deliveries/my-inbox?channel=ACTION"),
          api.get<{ unread: number }>("/api/v2/notifications/my/unread-count"),
          api.get<NotificationResponse[]>("/api/v2/notifications/my"),
        ]);
        setStats({
          letters: letters.length,
          approvals: queue.length,
          inbox: inbox.filter((d) => d.status === "PENDING" || d.status === "SEEN").length,
          unread: unread.unread,
        });
        setRecentLetters(letters.slice(0, 5));
        setRecentNotifications(notifications.slice(0, 4));
      } catch {
        setStats({ letters: 0, approvals: 0, inbox: 0, unread: 0 });
        setRecentLetters([]);
      }
    })();
  }, []);

  const statCards = [
    { href: "/letters", label: "My letters", value: stats?.letters, icon: Mail, tone: "text-primary-600 bg-primary-50" },
    { href: "/approvals", label: "Awaiting my approval", value: stats?.approvals, icon: CheckSquare, tone: "text-amber-600 bg-amber-50" },
    { href: "/inbox", label: "Inbox to act on", value: stats?.inbox, icon: Inbox, tone: "text-sky-600 bg-sky-50" },
    { href: "/notifications", label: "Unread notifications", value: stats?.unread, icon: Bell, tone: "text-rose-600 bg-rose-50" },
  ];

  const quickActions = [
    { href: "/letters?compose=1", label: "Write a letter", icon: PenSquare },
    { href: "/templates", label: "Design a template", icon: LayoutTemplate },
    { href: "/delegations", label: "Delegate my position", icon: UsersRound },
    { href: "/people", label: "Manage people", icon: UsersRound },
    { href: "/directory", label: "Browse the org chart", icon: Building2 },
    { href: "/insights", label: "View insights", icon: LineChart },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">
          {greeting()}
          {actorLabel ? `, ${actorLabel}` : ""}
        </h1>
        <p className="mt-1 text-sm text-ink-soft">Here is what needs your attention today.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map(({ href, label, value, icon: Icon, tone }) => (
          <Link
            key={href}
            href={href}
            className="group rounded-xl border border-outline bg-white p-5 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-raised"
          >
            <span className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${tone}`}>
              <Icon size={17} />
            </span>
            <p className="mt-4 text-[28px] font-semibold tracking-tight text-ink">
              {value === undefined ? "…" : value}
            </p>
            <p className="mt-0.5 text-[13px] text-ink-soft group-hover:text-primary-700">{label}</p>
          </Link>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {quickActions.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-outline bg-white px-3.5 text-[13px] font-medium text-ink shadow-sm transition-all hover:border-primary-400 hover:text-primary-700"
          >
            <Icon size={15} className="text-primary-600" />
            {label}
          </Link>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card title="Recent letters">
            {recentLetters === null && <ListSkeleton rows={4} />}
            {recentLetters?.length === 0 && (
              <p className="py-8 text-center text-sm text-slate-400">
                No letters yet —{" "}
                <Link href="/letters?compose=1" className="text-primary-700 hover:underline">
                  write your first one
                </Link>
                .
              </p>
            )}
            <ul className="divide-y divide-slate-100">
              {recentLetters?.map((letter) => (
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
        <Card title="Latest activity">
          {recentNotifications.length === 0 && (
            <p className="py-8 text-center text-sm text-slate-400">All quiet for now.</p>
          )}
          <ul className="space-y-3">
            {recentNotifications.map((notification) => (
              <li key={notification.id} className="text-sm">
                <p className={notification.read ? "text-slate-400" : "text-ink"}>
                  {notification.eventName}
                </p>
                <p className="text-xs text-slate-400">
                  <TimeAgo iso={notification.createdAt} />
                </p>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
