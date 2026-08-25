"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { api, ApiError, type LetterResponse } from "@/lib/api";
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
  StatusBadge,
  TextArea,
  TimeAgo,
} from "@/components/ui";

const FILTERS = ["ALL", "DRAFT", "SUBMITTED", "APPROVED", "DISPATCHED", "RETURNED_FOR_ADJUSTMENT"] as const;

export default function LettersPage() {
  const toast = useToast();
  const [letters, setLetters] = useState<LetterResponse[] | null>(null);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("ALL");
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [letterType, setLetterType] = useState("INTERNAL");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);

  const reload = useCallback(() => {
    api
      .get<LetterResponse[]>("/api/v2/letters/mine")
      .then(setLetters)
      .catch((e) => setError(e instanceof ApiError ? e.message : "Failed to load letters"));
  }, []);

  useEffect(reload, [reload]);

  // Deep link from the dashboard quick action: /letters?compose=1
  useEffect(() => {
    if (typeof window !== "undefined" && window.location.search.includes("compose=1")) {
      setCreating(true);
      window.history.replaceState(null, "", "/letters");
    }
  }, []);

  const visible = useMemo(() => {
    if (!letters) return null;
    const q = query.trim().toLowerCase();
    return letters.filter(
      (letter) =>
        (filter === "ALL" || letter.status === filter) &&
        (!q ||
          (letter.subject ?? "").toLowerCase().includes(q) ||
          (letter.referenceNumber ?? "").toLowerCase().includes(q)),
    );
  }, [letters, filter, query]);

  const createDraft = async () => {
    setBusy(true);
    setError(null);
    try {
      await api.post("/api/v2/letters", { letterType, subject, body });
      setCreating(false);
      setSubject("");
      setBody("");
      toast.success("Draft created");
      reload();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not create the letter");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <PageTitle>My letters</PageTitle>
          <p className="mt-1 text-sm text-ink-soft">Everything you have drafted or dispatched.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              className="h-9 w-60 rounded-lg border border-outline bg-white pl-9 pr-3 text-sm shadow-sm outline-none transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-primary-500 focus:shadow-glow"
              placeholder="Search subject or reference…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <Button onClick={() => setCreating(true)}>
            <Plus size={15} /> New letter
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
              filter === f
                ? "bg-ink text-white shadow-sm"
                : "border border-outline bg-white text-ink-soft hover:border-slate-300 hover:text-ink"
            }`}
          >
            {f === "ALL" ? "All" : f.replaceAll("_", " ")}
            {letters && f !== "ALL" && (
              <span
                className={`ml-1.5 rounded px-1 text-[10px] ${
                  filter === f ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"
                }`}
              >
                {letters.filter((l) => l.status === f).length}
              </span>
            )}
          </button>
        ))}
      </div>

      <ErrorNote message={error} />
      <Card>
        {visible === null && <ListSkeleton rows={5} />}
        {visible?.length === 0 && (
          <EmptyState
            message={
              query || filter !== "ALL"
                ? "Nothing matches this filter."
                : "No letters yet — draft your first one."
            }
          />
        )}
        {visible && visible.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="pb-2.5 pr-4">Subject</th>
                  <th className="pb-2.5 pr-4">Type</th>
                  <th className="pb-2.5 pr-4">Reference</th>
                  <th className="pb-2.5 pr-4">Status</th>
                  <th className="pb-2.5">Created</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((letter) => (
                  <tr key={letter.id} className="border-b border-slate-50 transition-colors hover:bg-slate-50/70">
                    <td className="py-3 pr-4">
                      <Link
                        href={`/letters/${letter.id}`}
                        className="font-medium text-ink hover:text-primary-700 hover:underline"
                      >
                        {letter.subject || "(no subject)"}
                      </Link>
                      {letter.urgent && (
                        <span className="ml-2 rounded-md bg-rose-50 px-1.5 py-0.5 text-[10px] font-semibold text-rose-600">
                          URGENT
                        </span>
                      )}
                    </td>
                    <td className="py-3 pr-4 text-ink-soft">{letter.letterType}</td>
                    <td className="py-3 pr-4 font-mono text-xs text-ink-soft">
                      {letter.referenceNumber ?? "—"}
                    </td>
                    <td className="py-3 pr-4">
                      <StatusBadge status={letter.status} />
                    </td>
                    <td className="py-3 text-ink-soft">
                      <TimeAgo iso={letter.createdAt} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {creating && (
        <Modal title="New letter" onClose={() => setCreating(false)}>
          <div className="space-y-4">
            <Input
              label="Letter type"
              value={letterType}
              onChange={(e) => setLetterType(e.target.value)}
              placeholder="INTERNAL, EXTERNAL, INTERNAL_MEMO…"
            />
            <Input label="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} />
            <TextArea label="Body" value={body} onChange={(e) => setBody(e.target.value)} rows={8} />
            <ErrorNote message={error} />
            <Button className="w-full" onClick={createDraft} disabled={busy}>
              {busy ? "Saving…" : "Create draft"}
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
