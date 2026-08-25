"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  CheckSquare,
  FileSearch,
  Home,
  Inbox,
  LayoutTemplate,
  LineChart,
  Mail,
  Network,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  UserRound,
  UsersRound,
} from "lucide-react";
import { api, type EmployeeResponse, type LetterResponse } from "@/lib/api";

interface Entry {
  key: string;
  group: "Navigate" | "Letters" | "People";
  label: string;
  hint?: string;
  href: string;
  icon: typeof Home;
}

const NAV_ENTRIES: Entry[] = [
  { key: "nav-home", group: "Navigate", label: "Home", href: "/", icon: Home },
  { key: "nav-letters", group: "Navigate", label: "Letters", href: "/letters", icon: Mail },
  { key: "nav-approvals", group: "Navigate", label: "Approvals", href: "/approvals", icon: CheckSquare },
  { key: "nav-inbox", group: "Navigate", label: "Inbox", href: "/inbox", icon: Inbox },
  { key: "nav-insights", group: "Navigate", label: "Insights", href: "/insights", icon: LineChart },
  { key: "nav-activity", group: "Navigate", label: "Activity feed", href: "/activity", icon: LineChart },
  { key: "nav-templates", group: "Navigate", label: "Template studio", href: "/templates", icon: LayoutTemplate },
  { key: "nav-directory", group: "Navigate", label: "Directory (org chart)", href: "/directory", icon: Network },
  { key: "nav-people", group: "Navigate", label: "People", href: "/people", icon: UsersRound },
  { key: "nav-delegations", group: "Navigate", label: "Delegations", href: "/delegations", icon: UsersRound },
  { key: "nav-structure", group: "Navigate", label: "Structure admin", href: "/identity", icon: Building2 },
  { key: "nav-roles", group: "Navigate", label: "Roles & permissions", href: "/roles", icon: ShieldCheck },
  { key: "nav-fields", group: "Navigate", label: "Field schemas", href: "/settings/fields", icon: SlidersHorizontal },
  { key: "nav-security", group: "Navigate", label: "Security & sessions", href: "/security", icon: ShieldCheck },
  { key: "nav-verify", group: "Navigate", label: "Verify a letter", href: "/verify", icon: FileSearch },
];

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [letters, setLetters] = useState<LetterResponse[]>([]);
  const [people, setPeople] = useState<EmployeeResponse[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setActive(0);
    inputRef.current?.focus();
    api.get<LetterResponse[]>("/api/v2/letters/mine").then(setLetters).catch(() => {});
    api.get<EmployeeResponse[]>("/api/v2/identity/employees").then(setPeople).catch(() => {});
  }, [open]);

  const entries = useMemo<Entry[]>(() => {
    const q = query.trim().toLowerCase();
    const nav = NAV_ENTRIES.filter((e) => !q || e.label.toLowerCase().includes(q));
    const letterEntries: Entry[] = letters
      .filter(
        (l) =>
          q &&
          ((l.subject ?? "").toLowerCase().includes(q) ||
            (l.referenceNumber ?? "").toLowerCase().includes(q)),
      )
      .slice(0, 6)
      .map((l) => ({
        key: `letter-${l.id}`,
        group: "Letters" as const,
        label: l.subject || "(no subject)",
        hint: l.referenceNumber ?? l.status,
        href: `/letters/${l.id}`,
        icon: Mail,
      }));
    const peopleEntries: Entry[] = people
      .filter((p) => q && p.displayName.toLowerCase().includes(q))
      .slice(0, 6)
      .map((p) => ({
        key: `person-${p.id}`,
        group: "People" as const,
        label: p.displayName,
        hint: p.active ? "active" : "inactive",
        href: `/people/${p.id}`,
        icon: UserRound,
      }));
    return [...nav.slice(0, q ? 5 : 14), ...letterEntries, ...peopleEntries];
  }, [query, letters, people]);

  const go = useCallback(
    (entry: Entry) => {
      onClose();
      router.push(entry.href);
    },
    [onClose, router],
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActive((a) => Math.min(a + 1, entries.length - 1));
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setActive((a) => Math.max(a - 1, 0));
      }
      if (e.key === "Enter" && entries[active]) go(entries[active]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, entries, active, go, onClose]);

  if (!open) return null;

  let lastGroup = "";
  return (
    <div
      className="fixed inset-0 z-[90] flex items-start justify-center bg-ink/30 p-4 pt-[12vh] backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-outline bg-white shadow-raised">
        <div className="flex items-center gap-3 border-b border-slate-100 px-4">
          <Search size={17} className="text-slate-400" />
          <input
            ref={inputRef}
            className="h-12 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-slate-400"
            placeholder="Search pages, letters, people…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
          />
          <kbd className="rounded-md border border-outline bg-slate-50 px-1.5 py-0.5 text-[10px] font-semibold text-slate-400">
            ESC
          </kbd>
        </div>
        <div className="max-h-[50vh] overflow-y-auto p-2">
          {entries.length === 0 && (
            <p className="py-8 text-center text-sm text-slate-400">No matches.</p>
          )}
          {entries.map((entry, index) => {
            const showGroup = entry.group !== lastGroup;
            lastGroup = entry.group;
            const Icon = entry.icon;
            return (
              <div key={entry.key}>
                {showGroup && (
                  <p className="px-3 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    {entry.group}
                  </p>
                )}
                <button
                  onMouseEnter={() => setActive(index)}
                  onClick={() => go(entry)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                    index === active ? "bg-primary-50 text-primary-800" : "text-ink"
                  }`}
                >
                  <Icon size={15} className={index === active ? "text-primary-600" : "text-slate-400"} />
                  <span className="flex-1 truncate">{entry.label}</span>
                  {entry.hint && <span className="text-xs text-slate-400">{entry.hint}</span>}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
