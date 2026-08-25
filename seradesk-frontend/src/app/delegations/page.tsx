"use client";

import { useCallback, useEffect, useState } from "react";
import {
  api,
  ApiError,
  loadSession,
  type AssignmentResponse,
  type DelegationResponse,
  type EmployeeResponse,
} from "@/lib/api";
import {
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorNote,
  Input,
  StatusBadge,
  formatDate,
} from "@/components/ui";
import { useToast } from "@/lib/toast";

export default function DelegationsPage() {
  const [assignments, setAssignments] = useState<AssignmentResponse[]>([]);
  const [employees, setEmployees] = useState<EmployeeResponse[]>([]);
  const [myDelegates, setMyDelegates] = useState<DelegationResponse[]>([]);
  const [delegatedToMe, setDelegatedToMe] = useState<DelegationResponse[]>([]);
  const [delegateEmployeeId, setDelegateEmployeeId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [ending, setEnding] = useState<string | null>(null);
  const toast = useToast();

  const session = typeof window !== "undefined" ? loadSession() : null;
  const myAssignment = assignments.find((a) => a.id === session?.actorId) ?? assignments[0];

  const employeeName = (id: string) =>
    employees.find((e) => e.id === id)?.displayName ?? `${id.slice(0, 8)}…`;

  const fail = (e: unknown) => setError(e instanceof ApiError ? e.message : "Request failed");

  const reload = useCallback(async () => {
    const current = loadSession();
    if (!current) return;
    try {
      const mine = await api.get<AssignmentResponse[]>(
        `/api/v2/identity/employees/${current.employeeId}/assignments`,
      );
      setAssignments(mine);
      const primary = mine.find((a) => a.id === current.actorId) ?? mine[0];
      if (primary) {
        setMyDelegates(
          await api.get<DelegationResponse[]>(
            `/api/v2/identity/delegations/my-delegates?assignmentId=${primary.id}`,
          ),
        );
      }
      setDelegatedToMe(
        await api.get<DelegationResponse[]>(
          `/api/v2/identity/delegations/delegated-to-me?employeeId=${current.employeeId}`,
        ),
      );
      api.get<EmployeeResponse[]>("/api/v2/identity/employees").then(setEmployees).catch(() => {});
    } catch (e) {
      fail(e);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const act = async (fn: () => Promise<unknown>, doneNotice?: string) => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await fn();
      if (doneNotice) {
        setNotice(doneNotice);
        toast.success(doneNotice);
      }
      reload();
    } catch (e) {
      fail(e);
    } finally {
      setBusy(false);
    }
  };

  const delegate = () =>
    act(
      () =>
        api.post("/api/v2/identity/delegations", {
          delegatorAssignmentId: myAssignment?.id,
          delegateEmployeeId,
          startDate: new Date(startDate).toISOString(),
          endDate: new Date(endDate).toISOString(),
        }),
      "Delegation created — it takes effect once the delegate accepts it.",
    );

  return (
    <div className="space-y-4">
      <h1 className="text-[22px] font-normal text-ink">Delegations</h1>
      <ErrorNote message={error} />
      {notice && (
        <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          {notice}
        </p>
      )}

      <Card title="Delegate my position">
        {!myAssignment ? (
          <EmptyState message="You need an active position assignment to delegate." />
        ) : (
          <div className="grid gap-2 sm:grid-cols-4">
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-slate-600">Delegate to</span>
              <select
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                value={delegateEmployeeId}
                onChange={(e) => setDelegateEmployeeId(e.target.value)}
              >
                <option value="">Choose an employee…</option>
                {employees
                  .filter((employee) => employee.id !== session?.employeeId && employee.active)
                  .map((employee) => (
                    <option key={employee.id} value={employee.id}>
                      {employee.displayName}
                    </option>
                  ))}
              </select>
            </label>
            <Input
              label="From"
              type="datetime-local"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
            <Input
              label="Until"
              type="datetime-local"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
            <div className="flex items-end">
              <Button onClick={delegate} disabled={busy || !delegateEmployeeId || !startDate || !endDate}>
                {busy ? "Working…" : "Delegate"}
              </Button>
            </div>
          </div>
        )}
        <p className="mt-3 text-xs text-slate-400">
          While a delegation is active you are locked out of the position, and when the delegate
          accepts, both of you are signed out everywhere and must sign in again.
        </p>
      </Card>

      <Card title="Delegations I handed out">
        {myDelegates.length === 0 && <EmptyState message="You have not delegated your position." />}
        <ul className="divide-y divide-slate-100">
          {myDelegates.map((delegation) => (
            <li key={delegation.id} className="flex items-center justify-between py-2.5 text-sm">
              <span className="text-slate-700">
                to <span className="font-medium">{employeeName(delegation.delegateEmployeeId)}</span>
                <span className="ml-2 text-xs text-slate-400">
                  {formatDate(delegation.startDate)} → {formatDate(delegation.endDate)}
                </span>
              </span>
              <span className="flex items-center gap-2">
                <StatusBadge status={delegation.status} />
                {delegation.status === "ACTIVE" && (
                  <Button variant="danger" onClick={() => setEnding(delegation.id)}>
                    End now
                  </Button>
                )}
              </span>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Positions delegated to me">
        {delegatedToMe.length === 0 && <EmptyState message="Nobody has delegated a position to you." />}
        <ul className="divide-y divide-slate-100">
          {delegatedToMe.map((delegation) => (
            <li key={delegation.id} className="flex items-center justify-between py-2.5 text-sm">
              <span className="text-slate-700">
                position <code className="text-xs">{delegation.positionId.slice(0, 8)}…</code>
                <span className="ml-2 text-xs text-slate-400">
                  {formatDate(delegation.startDate)} → {formatDate(delegation.endDate)}
                </span>
              </span>
              <span className="flex items-center gap-2">
                <StatusBadge status={delegation.status} />
                {delegation.status === "PENDING" && (
                  <>
                    <Button
                      onClick={() =>
                        act(
                          () => api.patch(`/api/v2/identity/delegations/${delegation.id}/accept`),
                          "Accepted — sign in again to act on the delegated position.",
                        )
                      }
                    >
                      Accept
                    </Button>
                    <Button
                      variant="danger"
                      onClick={() =>
                        act(() => api.patch(`/api/v2/identity/delegations/${delegation.id}/reject`))
                      }
                    >
                      Reject
                    </Button>
                  </>
                )}
              </span>
            </li>
          ))}
        </ul>
      </Card>
      {ending && (
        <ConfirmDialog
          title="End this delegation now?"
          message="The delegate immediately loses the ability to act on your position, and you regain it. This cannot be undone — you would have to create a new delegation."
          confirmLabel="End delegation"
          onConfirm={() =>
            act(
              () => api.patch(`/api/v2/identity/delegations/${ending}/end`),
              "Delegation ended.",
            )
          }
          onClose={() => setEnding(null)}
        />
      )}
    </div>
  );
}
