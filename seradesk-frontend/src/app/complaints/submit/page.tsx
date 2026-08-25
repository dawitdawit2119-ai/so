"use client";

import { useState } from "react";
import { api, ApiError, type TrackingResponse } from "@/lib/api";
import { Button, ErrorNote, Input, StatusBadge, TextArea } from "@/components/ui";

export default function PublicComplaintPage() {
  const [tenantId, setTenantId] = useState("main");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [phone, setPhone] = useState("");
  const [submitted, setSubmitted] = useState<TrackingResponse | null>(null);
  const [trackCode, setTrackCode] = useState("");
  const [tracked, setTracked] = useState<TrackingResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      const result = await api.post<TrackingResponse>(
        "/api/v2/complaints",
        { subject, description, attributes: phone ? { phone } : {} },
        { public: true, tenantId },
      );
      setSubmitted(result);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not submit the complaint");
    } finally {
      setBusy(false);
    }
  };

  const track = async () => {
    setBusy(true);
    setError(null);
    setTracked(null);
    try {
      setTracked(
        await api.get<TrackingResponse>(`/api/v2/complaints/track/${trackCode.trim()}`, {
          public: true,
          tenantId,
        }),
      );
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Tracking failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl space-y-6 p-6">
      <header>
        <h1 className="text-2xl font-medium tracking-tight text-primary-700">SeraDesk</h1>
        <p className="text-sm text-slate-500">Submit a complaint — no account needed.</p>
      </header>

      {submitted ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center">
          <p className="text-sm text-emerald-800">Your complaint was received. Your tracking code:</p>
          <p className="mt-2 font-mono text-2xl font-bold text-emerald-900">
            {submitted.trackingCode}
          </p>
          <p className="mt-2 text-xs text-emerald-700">
            Keep it safe — it is the only way to check the status.
          </p>
        </div>
      ) : (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
          <Input label="Office (tenant)" value={tenantId} onChange={(e) => setTenantId(e.target.value)} />
          <Input label="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} />
          <TextArea
            label="What happened?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <Input
            label="Phone (optional, for follow-up)"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <ErrorNote message={error} />
          <Button className="w-full" onClick={submit} disabled={busy}>
            {busy ? "Submitting…" : "Submit complaint"}
          </Button>
        </div>
      )}

      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-sm font-semibold text-slate-700">Check an existing complaint</h2>
        <div className="flex items-end gap-2">
          <div className="flex-1">
            <Input
              label="Tracking code"
              value={trackCode}
              onChange={(e) => setTrackCode(e.target.value)}
              placeholder="CPL-123456"
            />
          </div>
          <Button variant="secondary" onClick={track} disabled={busy}>
            Track
          </Button>
        </div>
        {tracked && (
          <div className="rounded-lg bg-slate-50 p-4 text-sm">
            <p className="flex items-center gap-2">
              <span className="font-mono">{tracked.trackingCode}</span>
              <StatusBadge status={tracked.status} />
            </p>
            {tracked.resolution && <p className="mt-2 text-slate-600">↳ {tracked.resolution}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
