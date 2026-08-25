"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, ShieldCheck, Trash2, X } from "lucide-react";
import {
  api,
  ApiError,
  type EmployeeResponse,
  type RoleAssignmentResponse,
  type RoleResponse,
} from "@/lib/api";
import { useToast } from "@/lib/toast";
import { PositionPicker } from "@/components/PositionPicker";
import {
  Button,
  Card,
  EmptyState,
  ErrorNote,
  Input,
  ListSkeleton,
  Modal,
  PageTitle,
  Segmented,
  Select,
} from "@/components/ui";

/** Known permission keys — open strings, so free-typing is always allowed too. */
const PERMISSION_CATALOG = [
  "*",
  "letters.dispatch",
  "letters.templates.manage",
  "identity.structure.manage",
  "identity.roles.manage",
  "identity.employees.manage",
];

const SUBJECT_TYPES = ["POSITION", "EMPLOYEE"] as const;

export default function RolesPage() {
  const toast = useToast();
  const [roles, setRoles] = useState<RoleResponse[] | null>(null);
  const [selected, setSelected] = useState<RoleResponse | null>(null);
  const [assignments, setAssignments] = useState<RoleAssignmentResponse[] | null>(null);
  const [employees, setEmployees] = useState<EmployeeResponse[]>([]);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [newPermission, setNewPermission] = useState("");
  const [assigning, setAssigning] = useState(false);
  const [subjectType, setSubjectType] = useState<(typeof SUBJECT_TYPES)[number]>("POSITION");
  const [subjectPositionId, setSubjectPositionId] = useState("");
  const [subjectEmployeeId, setSubjectEmployeeId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const fail = (e: unknown) =>
    setError(e instanceof ApiError ? e.message : "Request failed — check identity.roles permissions");

  const reload = useCallback(() => {
    api.get<RoleResponse[]>("/api/v2/identity/roles").then(setRoles).catch(fail);
    api.get<EmployeeResponse[]>("/api/v2/identity/employees").then(setEmployees).catch(() => {});
  }, []);
  useEffect(reload, [reload]);

  const openRole = useCallback(async (role: RoleResponse) => {
    setSelected(role);
    setAssignments(null);
    setError(null);
    try {
      setAssignments(
        await api.get<RoleAssignmentResponse[]>(`/api/v2/identity/roles/${role.id}/assignments`),
      );
    } catch (e) {
      fail(e);
      setAssignments([]);
    }
  }, []);

  const act = async (fn: () => Promise<unknown>, message?: string) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
      if (message) toast.success(message);
      reload();
      if (selected) {
        const fresh = await api.get<RoleResponse>(`/api/v2/identity/roles/${selected.id}`);
        openRole(fresh);
      }
    } catch (e) {
      fail(e);
    } finally {
      setBusy(false);
    }
  };

  const employeeName = (id: string) =>
    employees.find((e) => e.id === id)?.displayName ?? `${id.slice(0, 8)}…`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <PageTitle>Roles &amp; permissions</PageTitle>
          <p className="mt-1 text-sm text-ink-soft">
            Open permission keys with wildcards — grant to positions (inherited by holders) or to
            individual people.
          </p>
        </div>
        <Button onClick={() => setCreating(true)}>
          <Plus size={15} /> New role
        </Button>
      </div>
      <ErrorNote message={error} />

      <div className="grid gap-4 lg:grid-cols-[300px,1fr]">
        <Card title="Roles">
          {roles === null && <ListSkeleton rows={4} />}
          {roles?.length === 0 && <EmptyState message="No roles yet." />}
          <div className="space-y-2">
            {roles?.map((role) => (
              <button
                key={role.id}
                onClick={() => openRole(role)}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-left text-sm shadow-sm transition-all ${
                  selected?.id === role.id
                    ? "border-primary-400 bg-white shadow-glow"
                    : "border-outline bg-white hover:border-slate-300"
                }`}
              >
                <span className="flex items-center gap-2 font-medium text-ink">
                  <ShieldCheck size={14} className="text-primary-600" /> {role.name}
                </span>
                <span className="mt-1 block truncate text-xs text-slate-400">
                  {role.permissions.length} permission{role.permissions.length === 1 ? "" : "s"}
                </span>
              </button>
            ))}
          </div>
        </Card>

        {selected ? (
          <div className="space-y-4">
            <Card title={`Permissions — ${selected.name}`}>
              {selected.permissions.length === 0 && (
                <EmptyState message="This role grants nothing yet." />
              )}
              <div className="mb-4 flex flex-wrap gap-1.5">
                {selected.permissions.map((permission) => (
                  <span
                    key={permission}
                    className="inline-flex items-center gap-1.5 rounded-md border border-outline bg-white px-2 py-1 font-mono text-xs text-ink"
                  >
                    {permission}
                    <button
                      title="Revoke this permission"
                      className="text-slate-300 transition-colors hover:text-rose-500"
                      disabled={busy}
                      onClick={() =>
                        act(async () => {
                          await fetchWithBody("DELETE", `/api/v2/identity/roles/${selected.id}/permissions`, {
                            permission,
                          });
                        }, "Permission revoked")
                      }
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <Input
                    label="Grant a permission"
                    value={newPermission}
                    onChange={(e) => setNewPermission(e.target.value)}
                    placeholder="letters.dispatch, identity.*, *"
                    list="permission-catalog"
                  />
                  <datalist id="permission-catalog">
                    {PERMISSION_CATALOG.map((p) => (
                      <option key={p} value={p} />
                    ))}
                  </datalist>
                </div>
                <Button
                  variant="secondary"
                  disabled={busy || !newPermission.trim()}
                  onClick={() =>
                    act(
                      () =>
                        api.post(`/api/v2/identity/roles/${selected.id}/permissions`, {
                          permission: newPermission.trim(),
                        }),
                      "Permission granted",
                    ).then(() => setNewPermission(""))
                  }
                >
                  Grant
                </Button>
              </div>
            </Card>

            <Card
              title="Who holds this role"
              actions={
                <Button variant="secondary" onClick={() => setAssigning(true)}>
                  <Plus size={14} /> Assign
                </Button>
              }
            >
              {assignments === null && <ListSkeleton rows={2} />}
              {assignments?.length === 0 && <EmptyState message="Nobody holds this role yet." />}
              <ul className="divide-y divide-slate-100">
                {assignments?.map((assignment) => (
                  <li key={assignment.id} className="flex items-center justify-between py-2.5 text-sm">
                    <span className="text-ink">
                      <span className="mr-2 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
                        {assignment.subjectType}
                      </span>
                      {assignment.subjectType === "EMPLOYEE"
                        ? employeeName(assignment.subjectId)
                        : `position ${assignment.subjectId.slice(0, 8)}…`}
                    </span>
                    <button
                      title="Remove this grant"
                      className="text-slate-300 transition-colors hover:text-rose-500"
                      disabled={busy}
                      onClick={() =>
                        act(
                          () => api.del(`/api/v2/identity/roles/assignments/${assignment.id}`),
                          "Role grant removed",
                        )
                      }
                    >
                      <Trash2 size={15} />
                    </button>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        ) : (
          <div className="flex items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white/60 py-24 text-sm text-slate-400">
            Select a role on the left to manage its permissions and holders.
          </div>
        )}
      </div>

      {creating && (
        <Modal title="New role" onClose={() => setCreating(false)}>
          <div className="space-y-4">
            <Input label="Role name" value={name} onChange={(e) => setName(e.target.value)} />
            <ErrorNote message={error} />
            <Button
              className="w-full"
              disabled={busy || !name.trim()}
              onClick={() =>
                act(
                  () => api.post("/api/v2/identity/roles", { name, permissions: [] }),
                  "Role created — now grant it permissions",
                ).then(() => {
                  setCreating(false);
                  setName("");
                })
              }
            >
              Create role
            </Button>
          </div>
        </Modal>
      )}

      {assigning && selected && (
        <Modal title={`Assign role: ${selected.name}`} onClose={() => setAssigning(false)}>
          <div className="space-y-4">
            <Segmented
              options={SUBJECT_TYPES}
              value={subjectType}
              onChange={(next) => setSubjectType(next)}
            />
            {subjectType === "POSITION" ? (
              <PositionPicker
                selected={subjectPositionId ? [subjectPositionId] : []}
                onChange={(ids) => setSubjectPositionId(ids[0] ?? "")}
              />
            ) : (
              <Select
                label="Employee"
                value={subjectEmployeeId}
                onChange={(e) => setSubjectEmployeeId(e.target.value)}
              >
                <option value="">Choose an employee…</option>
                {employees.map((employee) => (
                  <option key={employee.id} value={employee.id}>
                    {employee.displayName}
                  </option>
                ))}
              </Select>
            )}
            <ErrorNote message={error} />
            <Button
              className="w-full"
              disabled={
                busy || (subjectType === "POSITION" ? !subjectPositionId : !subjectEmployeeId)
              }
              onClick={() =>
                act(
                  () =>
                    api.post(`/api/v2/identity/roles/${selected.id}/assignments`, {
                      subjectType,
                      subjectId:
                        subjectType === "POSITION" ? subjectPositionId : subjectEmployeeId,
                    }),
                  "Role assigned",
                ).then(() => setAssigning(false))
              }
            >
              Assign role
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}

/** DELETE with a JSON body — the api helper's del() does not take one. */
async function fetchWithBody(method: string, path: string, body: unknown) {
  const { API_BASE, loadSession } = await import("@/lib/api");
  const session = loadSession();
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      "x-tenant-id": session?.tenantId ?? "main",
      ...(session ? { Authorization: `Bearer ${session.token}` } : {}),
      ...(session?.actorId ? { "x-current-position-id": session.actorId } : {}),
    },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new ApiError(response.status, "request_failed", `Request failed (${response.status})`);
  return response.json();
}
