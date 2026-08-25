"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  Bell,
  Building2,
  CalendarClock,
  CheckSquare,
  Inbox,
  LayoutTemplate,
  LogOut,
  Mail,
  MessageSquareWarning,
  UserRound,
  UsersRound,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";

const NAV = [
  { href: "/letters", label: "Letters", icon: Mail },
  { href: "/approvals", label: "Approvals", icon: CheckSquare },
  { href: "/inbox", label: "Inbox", icon: Inbox },
  { href: "/templates", label: "Templates", icon: LayoutTemplate },
  { href: "/reservations", label: "Reservations", icon: CalendarClock },
  { href: "/complaints", label: "Complaints", icon: MessageSquareWarning },
  { href: "/delegations", label: "Delegations", icon: UsersRound },
  { href: "/identity", label: "Identity", icon: Building2 },
];

/** Routes reachable without a session (or without a selected acting position). */
const PUBLIC_ROUTES = ["/login", "/complaints/submit", "/track"];

export function Shell({ children }: { children: ReactNode }) {
  const { session, ready, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [unread, setUnread] = useState(0);

  const isPublic = PUBLIC_ROUTES.some((route) => pathname.startsWith(route));

  useEffect(() => {
    if (!ready || isPublic) return;
    if (!session) {
      router.replace("/login");
    } else if (!session.actorId && pathname !== "/select-position") {
      router.replace("/select-position");
    }
  }, [ready, session, isPublic, pathname, router]);

  useEffect(() => {
    if (!session?.actorId) return;
    let cancelled = false;
    const poll = async () => {
      try {
        const result = await api.get<{ unread: number }>("/api/v2/notifications/my/unread-count");
        if (!cancelled) setUnread(result.unread);
      } catch {
        // polling is best-effort
      }
    };
    poll();
    const timer = setInterval(poll, 15000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [session?.actorId]);

  if (isPublic || !session?.actorId) {
    return <main className="min-h-screen bg-slate-50">{children}</main>;
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="flex w-56 flex-col border-r border-slate-200 bg-white">
        <div className="px-5 py-4 text-lg font-bold tracking-tight text-indigo-700">
          SeraDesk
        </div>
        <nav className="flex-1 space-y-1 px-3">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${
                  active
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Icon size={16} />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-slate-100 p-3">
          <Link
            href="/select-position"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-slate-500 hover:bg-slate-100"
          >
            <UserRound size={14} />
            <span className="truncate">{session.actorLabel ?? "Acting position"}</span>
          </Link>
          <button
            onClick={logout}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-slate-500 hover:bg-slate-100"
          >
            <LogOut size={14} />
            Sign out
          </button>
        </div>
      </aside>
      <div className="flex flex-1 flex-col">
        <header className="flex h-14 items-center justify-end border-b border-slate-200 bg-white px-6">
          <Link
            href="/notifications"
            className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <Bell size={18} />
            {unread > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                {unread}
              </span>
            )}
          </Link>
        </header>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
