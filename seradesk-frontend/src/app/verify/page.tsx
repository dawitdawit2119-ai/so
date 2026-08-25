"use client";

import { useCallback, useEffect, useState } from "react";
import { BadgeCheck, FileSearch, ShieldAlert } from "lucide-react";
import { api, ApiError, loadSession, type VerificationResponse } from "@/lib/api";
import { Button, Card, ErrorNote, Input, PageTitle, StatusBadge } from "@/components/ui";

export default function VerifyPage() {
  const [letterId, setLetterId] = useState("");
  const [result, setResult] = useState<VerificationResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const verify = useCallback(async (value?: string) => {
    const id = (value ?? letterId).trim();
    if (!id) return;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const tenantId = loadSession()?.tenantId;
      setResult(
        await api.get<VerificationResponse>(`/api/v2/letters/verify/${id}`, {
          public: true,
          tenantId,
        }),
      );
    } catch (e) {
      setError(
        e instanceof ApiError && e.status === 404
          ? "No letter with that ID exists in this workspace."
          : e instanceof ApiError
            ? e.message
            : "Verification failed — is the backend reachable?",
      );
    } finally {
      setBusy(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [letterId]);

  // Deep link from a letter page: /verify?id=<letterId>
  useEffect(() => {
    const fromQuery = new URLSearchParams(window.location.search).get("id");
    if (fromQuery) {
      setLetterId(fromQuery);
      verify(fromQuery);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-4">
      <div>
        <PageTitle>Verify a letter</PageTitle>
        <p className="mt-1 text-sm text-ink-soft">
          The QR code on every official PDF points at this check — paste a letter ID to confirm
          authenticity.
        </p>
      </div>

      <Card>
        <div className="flex items-end gap-2">
          <div className="flex-1">
            <Input
              label="Letter ID"
              value={letterId}
              onChange={(e) => setLetterId(e.target.value)}
              placeholder="e.g. 6f1c9d2e-…"
              onKeyDown={(e) => e.key === "Enter" && verify()}
            />
          </div>
          <Button onClick={() => verify()} disabled={busy || !letterId.trim()}>
            <FileSearch size={15} /> {busy ? "Checking…" : "Verify"}
          </Button>
        </div>
        <ErrorNote message={error} />
      </Card>

      {result && (
        <Card>
          <div className="flex flex-wrap items-center gap-6">
            <div
              className={`flex h-16 w-16 items-center justify-center rounded-2xl ${
                result.authentic ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"
              }`}
            >
              {result.authentic ? <BadgeCheck size={30} /> : <ShieldAlert size={30} />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-lg font-semibold tracking-tight text-ink">
                {result.authentic
                  ? "Authentic dispatched letter"
                  : "Letter exists but is not dispatched"}
              </p>
              <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-soft">
                <StatusBadge status={result.status} />
                {result.referenceNumber && (
                  <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-ink">
                    {result.referenceNumber}
                  </span>
                )}
                {result.dispatchedAtEthiopian && <span>{result.dispatchedAtEthiopian}</span>}
              </p>
              {!result.authentic && (
                <p className="mt-2 text-xs text-amber-700">
                  Only DISPATCHED letters count as authentic official correspondence.
                </p>
              )}
            </div>
            {result.qrPngDataUri && (
              <div className="text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={result.qrPngDataUri}
                  alt="Verification QR code"
                  className="h-28 w-28 rounded-lg border border-outline"
                />
                <p className="mt-1 text-[10px] text-slate-400">printed on the PDF</p>
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
