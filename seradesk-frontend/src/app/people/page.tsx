"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ChevronRight, Plus, Search, UserRound } from "lucide-react";
import { api, ApiError, type EmployeeResponse } from "@/lib/api";
import { useToast } from "@/lib/toast";
import {
  Button,
  Card,
  EmptyState,
  ErrorNote,
  Input,
  ListSkeleton,
  Modal,
  PageTitle,
} from "@/components/ui";

export default function PeoplePage() {
  const toast = useToast();
  const [people, setPeople] = useState<EmployeeResponse[] | null>(null);
  const [query, setQuery] = useState("");
  const [showInactive, setShowInactive] = useState(false);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const reload = useCallback(() => {
    api
      .get<EmployeeResponse[]>("/api/v2/identity/employees")
      .then(setPeople)
      .catch((e) => setError(e instanceof ApiError ? e.message : "Failed to load people"));
  }, []);
  useEffect(reload, [reload]);

  const visible = useMemo(() => {
    if (!people) return null;
    const q = query.trim().toLowerCase();
    return people
      .filter((p) => showInactive || p.active)
      .filter(
        (p) =>
          !q ||
          p.displayName.toLowerCase().includes(q) ||
          String(p.attributes.email ?? "").toLowerCase().includes(q),
      );
  }, [people, query, showInactive]);

  const create = async () => {
    setBusy(true);
    setError(null);
    try {
      await api.post("/api/v2/identity/employees", {
        displayName: name,
        attributes: email ? { email } : {},
      });
      setCreating(false);
      setName("");
      setEmail("");
      toast.success("Employee added");
      reload();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not add the employee");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <PageTitle>People</PageTitle>
          <p className="mt-1 text-sm text-ink-soft">
            Everyone in the workspace — open a profile to manage assignments and access.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              className="h-9 w-60 rounded-lg border border-outline bg-white pl-9 pr-3 text-sm shadow-sm outline-none transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-primary-500 focus:shadow-glow"
              placeholder="Search name or email…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <Button onClick={() => setCreating(true)}>
            <Plus size={15} /> Add person
          </Button>
        </div>
      </div>

      <label className="flex w-fit cursor-pointer items-center gap-2 text-[13px] text-ink-soft">
        <input
          type="checkbox"
          className="h-3.5 w-3.5 accent-primary-600"
          checked={showInactive}
          onChange={(e) => setShowInactive(e.target.checked)}
        />
        Show deactivated people
      </label>

      <ErrorNote message={error} />
      <Card>
        {visible === null && <ListSkeleton rows={6} />}
        {visible?.length === 0 && <EmptyState message="Nobody matches." />}
        <ul className="divide-y divide-slate-100">
          {visible?.map((person) => (
            <li key={person.id}>
              <Link
                href={`/people/${person.id}`}
                className="group flex items-center gap-3 py-3 transition-colors hover:bg-slate-50/70"
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                    person.active ? "bg-primary-50 text-primary-700" : "bg-slate-100 text-slate-400"
                  }`}
                >
                  {person.displayName.charAt(0).toUpperCase()}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-ink">
                    {person.displayName}
                    {!person.active && (
                      <span className="ml-2 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
                        DEACTIVATED
                      </span>
                    )}
                  </span>
                  <span className="block truncate text-xs text-slate-400">
                    {String(person.attributes.email ?? "no email on file")}
                  </span>
                </span>
                <UserRound size={15} className="text-slate-300" />
                <ChevronRight
                  size={15}
                  className="text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-primary-500"
                />
              </Link>
            </li>
          ))}
        </ul>
      </Card>

      {creating && (
        <Modal title="Add person" onClose={() => setCreating(false)}>
          <div className="space-y-4">
            <Input label="Full name" value={name} onChange={(e) => setName(e.target.value)} />
            <Input
              label="Email (attribute)"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <ErrorNote message={error} />
            <Button className="w-full" onClick={create} disabled={busy || !name.trim()}>
              {busy ? "Saving…" : "Add person"}
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
