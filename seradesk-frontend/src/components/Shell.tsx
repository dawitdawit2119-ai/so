"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  Bell,
  Building2,
  CalendarClock,
  CheckSquare,
  FolderOpen,
  Home,
  Inbox,
  LayoutTemplate,
  LifeBuoy,
  LogOut,
  Mail,
  MessageSquareWarning,
  UsersRound,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/lib/toast";
import { API_BASE, api, loadSession } from "@/lib/api";

const EVENT_LABELS: Record<string, string> = {
  "letters.delivered": "A letter arrived in an inbox",
  "letters.dispatched": "A letter was dispatched",
  "letters.approved": "A letter was approved",
  "letters.submitted": "A letter was submitted for approval",
  "letters.moved": "A letter moved to the next approver",
  "letters.returned": "A letter was returned for adjustment",
  "letters.rejected": "A letter was rejected",
  "letters.escalated": "A letter was escalated",
  "identity.delegation.created": "A delegation is waiting for acceptance",
  "identity.delegation.accepted": "A delegation was accepted",
  "documents.shared": "A document was shared",
  "helpdesk.ticket.created": "A new support ticket was opened",
  "helpdesk.ticket.resolved": "A support ticket was resolved",
  "complaints.submitted": "A new complaint was submitted",
};

const NAV = [
  { href: "/", label: "Home", icon: Home },
  { href: "/letters", label: "Letters", icon: Mail },
  { href: "/approvals", label: "Approvals", icon: CheckSquare },
  { href: "/inbox", label: "Inbox", icon: Inbox },
  { href: "/documents", label: "Documents", icon: FolderOpen },
  { href: "/templates", label: "Templates", icon: LayoutTemplate },
  { href: "/reservations", label: "Reservations", icon: CalendarClock },
  { href: "/helpdesk", label: "Helpdesk", icon: LifeBuoy },
  { href: "/complaints", label: "Complaints", icon: MessageSquareWarning },
  { href: "/delegations", label: "Delegations", icon: UsersRound },
  { href: "/identity", label: "Identity", icon: Building2 },
];

/** Routes reachable without a session (or without a selected acting position). */
const PUBLIC_ROUTES = ["/login", "/complaints/submit", "/track"];

function Wordmark() {
  return (
    <span className="select-none text-[22px] tracking-tight">
      <span className="font-medium text-primary-700">Sera</span>
      <span className="font-normal text-ink-soft">Desk</span>
    </span>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const { session, ready, logout } = useAuth();
  const toast = useToast();
  const pathname = usePathname();
  const router = useRouter();
  const [unread, setUnread] = useState(0);
  const [approvalsCount, setApprovalsCount] = useState(0);
  const [inboxCount, setInboxCount] = useState(0);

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
        const [unreadResult, queue, inbox] = await Promise.all([
          api.get<{ unread: number }>("/api/v2/notifications/my/unread-count"),
          api.get<unknown[]>("/api/v2/approvals/my-queue"),
          api.get<{ status: string }[]>("/api/v2/deliveries/my-inbox?channel=ACTION"),
        ]);
        if (!cancelled) {
          setUnread(unreadResult.unread);
          setApprovalsCount(queue.length);
          setInboxCount(inbox.filter((d) => d.status === "PENDING" || d.status === "SEEN").length);
        }
      } catch {
        // polling is best-effort
      }
    };
    poll();
    const timer = setInterval(poll, 30000);

    // Live pushes over STOMP; polling stays as the fallback.
    let deactivate: (() => void) | undefined;
    (async () => {
      try {
        const [{ Client }, { default: SockJS }] = await Promise.all([
          import("@stomp/stompjs"),
          import("sockjs-client"),
        ]);
        const client = new Client({
          webSocketFactory: () => new SockJS(`${API_BASE}/ws-seradesk`) as WebSocket,
          reconnectDelay: 5000,
        });
        client.onConnect = () => {
          const tenantId = loadSession()?.tenantId;
          if (tenantId) {
            client.subscribe(`/topic/tenant/${tenantId}`, (message) => {
              poll();
              try {
                const event = JSON.parse(message.body) as { eventName?: string };
                const label = event.eventName ? EVENT_LABELS[event.eventName] : undefined;
                if (label) toast.info(label);
              } catch {
                // unparseable push — counts still refreshed
              }
            });
          }
        };
        client.activate();
        deactivate = () => client.deactivate();
      } catch {
        // no live channel — polling covers it
      }
    })();

    return () => {
      cancelled = true;
      clearInterval(timer);
      deactivate?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.actorId]);

  if (isPublic || !session?.actorId) {
    return <main className="min-h-screen bg-surface">{children}</main>;
  }

  const initial = (loadSession()?.actorLabel ?? "S").charAt(0).toUpperCase();

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      {/* Top app bar */}
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-outline bg-white px-4">
        <Link href="/" className="flex items-center gap-2 px-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600 text-sm font-bold text-white">
            S
          </span>
          <Wordmark />
        </Link>
        <div className="flex items-center gap-1">
          <Link
            href="/select-position"
            className="mr-1 hidden items-center rounded-full border border-outline px-4 py-1.5 text-sm text-ink-soft hover:bg-black/[.04] sm:flex"
            title="Change acting position"
          >
            {session.actorLabel ?? "Acting position"}
          </Link>
          <Link
            href="/notifications"
            className="relative flex h-10 w-10 items-center justify-center rounded-full text-ink-soft hover:bg-black/[.06]"
            title="Notifications"
          >
            <Bell size={20} />
            {unread > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-gred px-1 text-[10px] font-bold text-white">
                {unread}
              </span>
            )}
          </Link>
          <button
            onClick={logout}
            className="flex h-10 w-10 items-center justify-center rounded-full text-ink-soft hover:bg-black/[.06]"
            title="Sign out"
          >
            <LogOut size={18} />
          </button>
          <span
            className="ml-1 flex h-9 w-9 items-center justify-center rounded-full bg-primary-100 text-sm font-medium text-primary-800"
            title={session.actorLabel ?? ""}
          >
            {initial}
          </span>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Nav rail */}
        <aside className="w-60 shrink-0 py-4 pl-3 pr-2">
          <nav className="space-y-1">
            {NAV.map(({ href, label, icon: Icon }) => {
              const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
              const badge =
                href === "/approvals" ? approvalsCount : href === "/inbox" ? inboxCount : 0;
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex h-10 items-center gap-4 rounded-full px-5 text-sm transition-colors ${
                    active
                      ? "bg-primary-100 font-medium text-primary-900"
                      : "text-ink-soft hover:bg-black/[.05]"
                  }`}
                >
                  <Icon size={18} className={active ? "text-primary-800" : ""} />
                  <span className="flex-1">{label}</span>
                  {badge > 0 && (
                    <span className="rounded-full bg-primary-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                      {badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="min-w-0 flex-1 px-6 py-6">{children}</main>
      </div>
    </div>
  );
}
