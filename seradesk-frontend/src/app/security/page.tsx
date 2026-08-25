"use client";

import { useCallback, useEffect, useState } from "react";
import { MonitorSmartphone, ShieldCheck } from "lucide-react";
import { api, ApiError, loadSession, type SessionResponse } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/lib/toast";
import {
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorNote,
  ListSkeleton,
  PageTitle,
  StatusBadge,
  formatDate,
} from "@/components/ui";

export default function SecurityPage() {
  const { logout } = useAuth();
  const toast = useToast();
  const [sessions, setSessions] = useState<SessionResponse[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [revoking, setRevoking] = useState<SessionResponse | null>(null);
  const [busy, setBusy] = useState(false);

  const current = typeof window !== "undefined" ? loadSession() : null;

  const reload = useCallback(() => {
    const session = loadSession();
    if (!session) return;
    api
      .get<SessionResponse[]>(`/api/v2/identity/auth/sessions?employeeId=${session.employeeId}`)
      .then(setSessions)
      .catch((e) => setError(e instanceof ApiError ? e.message : "Failed to load sessions"));
  }, []);
  useEffect(reload, [reload]);

  const revoke = async (session: SessionResponse) => {
    setBusy(true);
    setError(null);
    try {
      await api.del(`/api/v2/identity/auth/sessions/${session.id}`);
      if (session.id === current?.sessionId) {
        // We just revoked this very device — clean sign-out.
        await logout();
        return;
      }
      toast.success("Session revoked");
      reload();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not revoke the session");
    } finally {
      setBusy(false);
    }
  };

  const active = sessions?.filter((s) => s.status === "ACTIVE") ?? [];
  const past = sessions?.filter((s) => s.status !== "ACTIVE") ?? [];

  return (
    <div className="space-y-4">
      <div>
        <PageTitle>Security &amp; sessions</PageTitle>
        <p className="mt-1 text-sm text-ink-soft">
          Sessions are server-side and revocable — pulling one signs that device out instantly.
        </p>
      </div>
      <ErrorNote message={error} />

      <Card title="Active sessions">
        {sessions === null && <ListSkeleton rows={3} />}
        {sessions !== null && active.length === 0 && (
          <EmptyState message="No active sessions — which is odd, since you are signed in." />
        )}
        <ul className="divide-y divide-slate-100">
          {active.map((session) => {
            const isCurrent = session.id === current?.sessionId;
            return (
              <li key={session.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
                    <MonitorSmartphone size={16} />
                  </span>
                  <span>
                    <span className="flex items-center gap-2 text-sm font-medium text-ink">
                      Session {session.id.slice(0, 8)}…
                      {isCurrent && (
                        <span className="rounded-md bg-primary-50 px-1.5 py-0.5 text-[10px] font-semibold text-primary-700">
                          THIS DEVICE
                        </span>
                      )}
                    </span>
                    <span className="block text-xs text-slate-400">
                      started {formatDate(session.createdAt)} · expires {formatDate(session.expiresAt)}
                    </span>
                  </span>
                </span>
                <Button
                  variant={isCurrent ? "secondary" : "danger"}
                  disabled={busy}
                  onClick={() => setRevoking(session)}
                >
                  {isCurrent ? "Sign out here" : "Revoke"}
                </Button>
              </li>
            );
          })}
        </ul>
      </Card>

      {past.length > 0 && (
        <Card title="Past sessions">
          <ul className="divide-y divide-slate-100">
            {past.slice(0, 10).map((session) => (
              <li key={session.id} className="flex items-center justify-between py-2.5 text-sm">
                <span className="text-ink-soft">
                  Session {session.id.slice(0, 8)}…
                  <span className="ml-2 text-xs text-slate-400">
                    started {formatDate(session.createdAt)}
                  </span>
                </span>
                <StatusBadge status={session.status} />
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Card title="How access works here">
        <ul className="space-y-2.5 text-sm leading-6 text-ink-soft">
          {[
            "Every request carries your session token plus the position you act from — actions are attributed to the position, not just the person.",
            "Accepting a delegation revokes both parties' sessions everywhere; both must sign in again.",
            "While your position is delegated, you are locked out of it until the delegation ends.",
            "Debarring an organization blocks all of its sign-ins immediately.",
          ].map((line) => (
            <li key={line} className="flex gap-2.5">
              <ShieldCheck size={16} className="mt-1 shrink-0 text-primary-600" />
              {line}
            </li>
          ))}
        </ul>
      </Card>

      {revoking && (
        <ConfirmDialog
          title={
            revoking.id === current?.sessionId ? "Sign out on this device?" : "Revoke this session?"
          }
          message={
            revoking.id === current?.sessionId
              ? "You will be signed out here and returned to the login screen."
              : "That device will be signed out instantly and its token becomes useless."
          }
          confirmLabel={revoking.id === current?.sessionId ? "Sign out" : "Revoke"}
          onConfirm={() => revoke(revoking)}
          onClose={() => setRevoking(null)}
        />
      )}
    </div>
  );
}
