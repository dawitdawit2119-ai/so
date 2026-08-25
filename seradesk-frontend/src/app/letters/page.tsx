"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { api, ApiError, type LetterResponse } from "@/lib/api";
import {
  Button,
  Card,
  EmptyState,
  ErrorNote,
  Input,
  Modal,
  StatusBadge,
  TextArea,
  formatDate,
} from "@/components/ui";

export default function LettersPage() {
  const [letters, setLetters] = useState<LetterResponse[] | null>(null);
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

  const createDraft = async () => {
    setBusy(true);
    setError(null);
    try {
      await api.post("/api/v2/letters", { letterType, subject, body });
      setCreating(false);
      setSubject("");
      setBody("");
      reload();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not create the letter");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-[22px] font-normal text-ink">My letters</h1>
        <Button onClick={() => setCreating(true)}>
          <span className="flex items-center gap-1.5">
            <Plus size={15} /> New letter
          </span>
        </Button>
      </div>
      <ErrorNote message={error} />
      <Card>
        {letters === null && <p className="py-6 text-center text-sm text-slate-400">Loading…</p>}
        {letters?.length === 0 && <EmptyState message="No letters yet — draft your first one." />}
        {letters && letters.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                  <th className="pb-2 pr-4">Subject</th>
                  <th className="pb-2 pr-4">Type</th>
                  <th className="pb-2 pr-4">Reference</th>
                  <th className="pb-2 pr-4">Status</th>
                  <th className="pb-2">Created</th>
                </tr>
              </thead>
              <tbody>
                {letters.map((letter) => (
                  <tr key={letter.id} className="border-b border-slate-50 hover:bg-slate-50">
                    <td className="py-2.5 pr-4">
                      <Link
                        href={`/letters/${letter.id}`}
                        className="font-medium text-primary-700 hover:underline"
                      >
                        {letter.subject || "(no subject)"}
                      </Link>
                    </td>
                    <td className="py-2.5 pr-4 text-slate-500">{letter.letterType}</td>
                    <td className="py-2.5 pr-4 text-slate-500">{letter.referenceNumber ?? "—"}</td>
                    <td className="py-2.5 pr-4">
                      <StatusBadge status={letter.status} />
                    </td>
                    <td className="py-2.5 text-slate-500">{formatDate(letter.createdAt)}</td>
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
