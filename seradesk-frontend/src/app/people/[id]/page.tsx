"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, KeyRound, Plus, Trash2 } from "lucide-react";
import {
  api,
  ApiError,
  type AssignmentResponse,
  type DelegationResponse,
  type EmployeeResponse,
  type PositionResponse,
} from "@/lib/api";
import { useToast } from "@/lib/toast";
import { PositionPicker } from "@/components/PositionPicker";
import {
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorNote,
  Input,
  ListSkeleton,
  Modal,
  StatusBadge,
  formatDate,
} from "@/components/ui";

export default function PersonProfilePage() {
  const { id } = useParams<{ id: string }>();
  const toast = useToast();
  const [person, setPerson] = useState<EmployeeResponse | null>(null);
  const [assignments, setAssignments] = useState<AssignmentResponse[] | null>(null);
  const [positionTitles, setPositionTitles] = useState<Record<string, string>>({});
  const [delegations, setDelegations] = useState<DelegationResponse[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const [positionId, setPositionId] = useState("");
  const [accountModal, setAccountModal] = useState(false);
  const [accountEmail, setAccountEmail] = useState("");
  const [accountPassword, setAccountPassword] = useState("");
  const [confirmToggle, setConfirmToggle] = useState(false);
  const [attrKey, setAttrKey] = useState("");
  const [attrValue, setAttrValue] = useState("");

  const fail = (e: unknown) => setError(e instanceof ApiError ? e.message : "Request failed");

  const reload = useCallback(async () => {
    try {
      const employee = await api.get<EmployeeResponse>(`/api/v2/identity/employees/${id}`);
      setPerson(employee);
      setAccountEmail(typeof employee.attributes.email === "string" ? employee.attributes.email : "");
      const rows = await api.get<AssignmentResponse[]>(
        `/api/v2/identity/employees/${id}/assignments`,
      );
      setAssignments(rows);
      // Resolve position titles for readable assignment rows.
      const titles: Record<string, string> = {};
      await Promise.all(
        rows.map(async (row) => {
          try {
            const position = await api.get<PositionResponse>(
              `/api/v2/identity/positions/${row.positionId}`,
            );
            titles[row.positionId] = position.title;
          } catch {
            titles[row.positionId] = row.positionId.slice(0, 8) + "…";
          }
        }),
      );
      setPositionTitles(titles);
      api
        .get<DelegationResponse[]>(`/api/v2/identity/delegations/delegated-to-me?employeeId=${id}`)
        .then(setDelegations)
        .catch(() => {});
    } catch (e) {
      fail(e);
    }
  }, [id]);

  useEffect(() => {
    reload();
  }, [reload]);

  const act = async (fn: () => Promise<unknown>, message?: string) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
      if (message) toast.success(message);
      reload();
    } catch (e) {
      fail(e);
    } finally {
      setBusy(false);
    }
  };

  if (!person) {
    return (
      <div className="space-y-4">
        <ErrorNote message={error} />
        <ListSkeleton rows={5} />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Link
        href="/people"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-soft hover:text-ink"
      >
        <ArrowLeft size={14} /> All people
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4">
          <span
            className={`flex h-14 w-14 items-center justify-center rounded-full text-xl font-semibold ${
              person.active ? "bg-primary-50 text-primary-700" : "bg-slate-100 text-slate-400"
            }`}
          >
            {person.displayName.charAt(0).toUpperCase()}
          </span>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-ink">
              {person.displayName}
              {typeof person.attributes.nameAm === "string" && person.attributes.nameAm && (
                <span className="ml-3 text-lg font-normal text-ink-soft">
                  {person.attributes.nameAm}
                </span>
              )}
            </h1>
            <p className="mt-0.5 text-sm text-ink-soft">
              {String(person.attributes.email ?? "no email on file")} ·{" "}
              {person.active ? "active" : "deactivated"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={() => setAccountModal(true)}>
            <KeyRound size={14} /> Login account
          </Button>
          <Button
            variant={person.active ? "danger" : "primary"}
            onClick={() => setConfirmToggle(true)}
            disabled={busy}
          >
            {person.active ? "Deactivate" : "Activate"}
          </Button>
        </div>
      </div>
      <ErrorNote message={error} />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card
          title="Position assignments"
          actions={
            <Button variant="secondary" onClick={() => setAssigning(true)}>
              <Plus size={14} /> Assign
            </Button>
          }
        >
          {assignments === null && <ListSkeleton rows={3} />}
          {assignments?.length === 0 && (
            <EmptyState message="No positions assigned — they cannot act in the workspace yet." />
          )}
          <ul className="divide-y divide-slate-100">
            {assignments?.map((assignment) => (
              <li key={assignment.id} className="flex items-center justify-between py-2.5 text-sm">
                <Link
                  href={`/identity/positions/${assignment.positionId}`}
                  className="font-medium text-ink hover:text-primary-700 hover:underline"
                >
                  {positionTitles[assignment.positionId] ?? "…"}
                </Link>
                <span className="flex items-center gap-3">
                  <span className="text-xs text-slate-400">since {formatDate(assignment.startDate)}</span>
                  <StatusBadge status={assignment.status} />
                </span>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Delegations received">
          {delegations.length === 0 && (
            <EmptyState message="No positions have been delegated to this person." />
          )}
          <ul className="divide-y divide-slate-100">
            {delegations.map((delegation) => (
              <li key={delegation.id} className="flex items-center justify-between py-2.5 text-sm">
                <span className="text-ink-soft">
                  position{" "}
                  <Link
                    href={`/identity/positions/${delegation.positionId}`}
                    className="font-medium text-ink hover:text-primary-700 hover:underline"
                  >
                    {delegation.positionId.slice(0, 8)}…
                  </Link>
                  <span className="ml-2 text-xs text-slate-400">
                    {formatDate(delegation.startDate)} → {formatDate(delegation.endDate)}
                  </span>
                </span>
                <StatusBadge status={delegation.status} />
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card title="Profile attributes (schema-free, no migration needed)">
        {Object.keys(person.attributes).length === 0 && (
          <EmptyState message="No attributes yet." />
        )}
        <ul className="mb-4 divide-y divide-slate-100">
          {Object.entries(person.attributes).map(([key, value]) => (
            <li key={key} className="flex items-center justify-between py-2 text-sm">
              <span className="font-mono text-xs text-ink-soft">{key}</span>
              <span className="flex items-center gap-2">
                <span className="text-ink">{String(value)}</span>
                <button
                  className="text-slate-300 transition-colors hover:text-rose-500"
                  title="Remove attribute"
                  onClick={() => {
                    const next = { ...person.attributes };
                    delete next[key];
                    act(
                      () => api.put(`/api/v2/identity/employees/${id}/attributes`, next),
                      "Attribute removed",
                    );
                  }}
                >
                  <Trash2 size={14} />
                </button>
              </span>
            </li>
          ))}
        </ul>
        <div className="flex items-end gap-2">
          <Input label="Attribute" value={attrKey} onChange={(e) => setAttrKey(e.target.value)} placeholder="phone, office, badgeNumber…" />
          <Input label="Value" value={attrValue} onChange={(e) => setAttrValue(e.target.value)} />
          <Button
            variant="secondary"
            disabled={!attrKey.trim() || busy}
            onClick={() =>
              act(
                () =>
                  api.put(`/api/v2/identity/employees/${id}/attributes`, {
                    ...person.attributes,
                    [attrKey.trim()]: attrValue,
                  }),
                "Attribute saved",
              ).then(() => {
                setAttrKey("");
                setAttrValue("");
              })
            }
          >
            Save
          </Button>
        </div>
      </Card>

      {assigning && (
        <Modal title={`Assign ${person.displayName} to a position`} onClose={() => setAssigning(false)}>
          <div className="space-y-4">
            <PositionPicker
              selected={positionId ? [positionId] : []}
              onChange={(ids) => setPositionId(ids[0] ?? "")}
            />
            <ErrorNote message={error} />
            <Button
              className="w-full"
              disabled={!positionId || busy}
              onClick={() =>
                act(
                  () => api.post(`/api/v2/identity/employees/${id}/assignments`, { positionId }),
                  "Position assigned",
                ).then(() => setAssigning(false))
              }
            >
              Assign to selected position
            </Button>
          </div>
        </Modal>
      )}

      {accountModal && (
        <Modal title="Login account" onClose={() => setAccountModal(false)}>
          <div className="space-y-4">
            <Input label="Email" value={accountEmail} onChange={(e) => setAccountEmail(e.target.value)} />
            <Input
              label="Initial password"
              type="password"
              value={accountPassword}
              onChange={(e) => setAccountPassword(e.target.value)}
            />
            <ErrorNote message={error} />
            <Button
              className="w-full"
              disabled={busy || !accountEmail || !accountPassword}
              onClick={() =>
                act(
                  () =>
                    api.post("/api/v2/identity/auth/register", {
                      employeeId: id,
                      email: accountEmail,
                      password: accountPassword,
                    }),
                  "Account created — they can sign in now",
                ).then(() => {
                  setAccountPassword("");
                  setAccountModal(false);
                })
              }
            >
              Create account
            </Button>
          </div>
        </Modal>
      )}

      {confirmToggle && (
        <ConfirmDialog
          title={person.active ? "Deactivate this person?" : "Activate this person?"}
          message={
            person.active
              ? "They will no longer be able to act in the workspace until reactivated."
              : "They will regain the ability to act on their assigned positions."
          }
          confirmLabel={person.active ? "Deactivate" : "Activate"}
          danger={person.active}
          onConfirm={() =>
            act(
              () =>
                api.patch(
                  `/api/v2/identity/employees/${id}/${person.active ? "deactivate" : "activate"}`,
                ),
              person.active ? "Person deactivated" : "Person activated",
            )
          }
          onClose={() => setConfirmToggle(false)}
        />
      )}
    </div>
  );
}
