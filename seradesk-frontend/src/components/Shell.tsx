"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  Activity,
  Bell,
  Building2,
  CheckSquare,
  FileSearch,
  Home,
  Inbox,
  LayoutTemplate,
  LineChart,
  LogOut,
  Mail,
  Network,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  UsersRound,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/lib/toast";
import { API_BASE, api, loadSession } from "@/lib/api";
import { CommandPalette } from "@/components/CommandPalette";

const NAV_GROUPS: {
  label: string | null;
  items: { href: string; label: string; icon: typeof Home }[];
}[] = [
  {
    label: null,
    items: [
      { href: "/", label: "Home", icon: Home },
      { href: "/insights", label: "Insights", icon: LineChart },
      { href: "/activity", label: "Activity", icon: Activity },
    ],
  },
  {
    label: "Correspondence",
    items: [
      { href: "/letters", label: "Letters", icon: Mail },
      { href: "/approvals", label: "Approvals", icon: CheckSquare },
      { href: "/inbox", label: "Inbox", icon: Inbox },
      { href: "/templates", label: "Templates", icon: LayoutTemplate },
      { href: "/verify", label: "Verify", icon: FileSearch },
    ],
  },
  {
    label: "Organization",
    items: [
      { href: "/directory", label: "Directory", icon: Network },
      { href: "/people", label: "People", icon: UsersRound },
      { href: "/delegations", label: "Delegations", icon: UsersRound },
      { href: "/identity", label: "Structure", icon: Building2 },
    ],
  },
  {
    label: "Administration",
    items: [
      { href: "/roles", label: "Roles", icon: ShieldCheck },
      { href: "/settings/fields", label: "Fields", icon: SlidersHorizontal },
      { href: "/security", label: "Security", icon: ShieldCheck },
    ],
  },
];

const PUBLIC_ROUTES = ["/login"];

const EVENT_LABELS: Record<string, string> = {
  "letters.delivered": "A letter arrived in an inbox",
  "letters.dispatched": "A letter was dispatched",
  "letters.approved": "A letter was approved",
  "letters.submitted": "A letter was submitted for approval",
  "letters.moved": "A letter moved to the next approver",
  "letters.returned": "A letter was returned for adjustment",
  "letters.rejected": "A letter was rejected",
  "letters.escalated": "A letter was escalated",
  "letters.commented": "Someone commented on a letter",
  "identity.delegation.created": "A delegation is waiting for acceptance",
  "identity.delegation.accepted": "A delegation was accepted",
};

export function Shell({ children }: { children: ReactNode }) {
  const { session, ready, logout } = useAuth();
  const toast = useToast();
  const pathname = usePathname();
  const router = useRouter();
  const [unread, setUnread] = useState(0);
  const [approvalsCount, setApprovalsCount] = useState(0);
  const [inboxCount, setInboxCount] = useState(0);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const isPublic = PUBLIC_ROUTES.some((route) => pathname.startsWith(route));

  useEffect(() => {
    if (!ready || isPublic) return;
    if (!session) {
      router.replace("/login");
    } else if (!session.actorId && pathname !== "/select-position") {
      router.replace("/select-position");
    }
  }, [ready, session, isPublic, pathname, router]);

  // Global Ctrl/Cmd+K opens the command palette.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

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
        // best-effort
      }
    };
    poll();
    const timer = setInterval(poll, 30000);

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
                // counts still refreshed
              }
            });
          }
        };
        client.activate();
        deactivate = () => client.deactivate();
      } catch {
        // polling covers it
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
    <div className="flex min-h-screen bg-surface">
      {/* Dark sidebar */}
      <aside className="fixed inset-y-0 left-0 flex w-60 flex-col bg-sidebar">
        <Link href="/" className="flex items-center gap-2.5 px-5 pb-4 pt-5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary-400 to-primary-600 text-sm font-bold text-white shadow-glow">
            S
          </span>
          <span className="text-[17px] font-semibold tracking-tight text-white">
            Sera<span className="font-normal text-slate-400">Desk</span>
          </span>
        </Link>
        <button
          onClick={() => setPaletteOpen(true)}
          className="mx-3 mb-2 flex h-8 items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.04] px-2.5 text-xs text-slate-400 transition-colors hover:bg-white/[0.07] hover:text-slate-300"
        >
          <Search size={13} />
          <span className="flex-1 text-left">Search…</span>
          <kbd className="rounded border border-white/10 px-1 text-[9px] font-semibold text-slate-500">
            Ctrl K
          </kbd>
        </button>
        <nav className="flex-1 overflow-y-auto px-3 pb-2">
          {NAV_GROUPS.map((group, groupIndex) => (
            <div key={groupIndex} className="mb-1">
              {group.label && (
                <p className="px-3 pb-1 pt-3 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  {group.label}
                </p>
              )}
              <div className="space-y-0.5">
                {group.items.map(({ href, label, icon: Icon }) => {
                  const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
                  const badge =
                    href === "/approvals" ? approvalsCount : href === "/inbox" ? inboxCount : 0;
                  return (
                    <Link
                      key={href}
                      href={href}
                      className={`group relative flex h-8 items-center gap-3 rounded-lg px-3 text-[13px] font-medium transition-colors ${
                        active
                          ? "bg-white/[0.08] text-white"
                          : "text-slate-400 hover:bg-white/[0.05] hover:text-slate-200"
                      }`}
                    >
                      {active && (
                        <span className="absolute -left-3 h-4 w-1 rounded-r-full bg-primary-400" />
                      )}
                      <Icon size={15} className={active ? "text-primary-400" : ""} />
                      <span className="flex-1">{label}</span>
                      {badge > 0 && (
                        <span className="rounded-md bg-primary-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-primary-300">
                          {badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
        <div className="border-t border-white/[0.06] p-3">
          <Link
            href="/select-position"
            className="flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-white/[0.05]"
            title="Change acting position"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-500/20 text-sm font-semibold text-primary-300">
              {initial}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[13px] font-medium text-slate-200">
                {session.actorLabel ?? "Acting position"}
              </span>
              <span className="block text-[11px] text-slate-500">Switch position</span>
            </span>
          </Link>
        </div>
      </aside>

      {/* Workspace */}
      <div className="ml-60 flex min-h-screen flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-14 items-center justify-end gap-1 border-b border-outline bg-white/80 px-6 backdrop-blur">
          <Link
            href="/notifications"
            className="relative flex h-9 w-9 items-center justify-center rounded-lg text-ink-soft transition-colors hover:bg-slate-100 hover:text-ink"
            title="Notifications"
          >
            <Bell size={18} />
            {unread > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-gred px-1 text-[10px] font-bold text-white">
                {unread}
              </span>
            )}
          </Link>
          <button
            onClick={logout}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-soft transition-colors hover:bg-slate-100 hover:text-ink"
            title="Sign out"
          >
            <LogOut size={17} />
          </button>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-8 py-8">{children}</main>
      </div>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}
