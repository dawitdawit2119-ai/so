"use client";

import { useCallback, useEffect, useState } from "react";
import {
  api,
  ApiError,
  type AssignmentResponse,
  type DepartmentResponse,
  type EmployeeResponse,
  type OrganizationResponse,
  type PositionResponse,
  type RoleResponse,
} from "@/lib/api";
import { Button, Card, EmptyState, ErrorNote, Input, Modal, StatusBadge } from "@/components/ui";

const TABS = ["Organizations", "Departments", "Positions", "Employees", "Roles"] as const;

export default function IdentityPage() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Organizations");
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-[22px] font-normal text-ink">Identity &amp; organization</h1>
        <div className="flex rounded-lg border border-slate-200 bg-white p-0.5">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => {
                setTab(t);
                setError(null);
              }}
              className={`rounded-md px-3 py-1 text-xs font-semibold ${
                tab === t ? "bg-primary-600 text-white" : "text-slate-500 hover:bg-slate-100"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
      <ErrorNote message={error} />
      {tab === "Organizations" && <Organizations onError={setError} />}
      {tab === "Departments" && <Departments onError={setError} />}
      {tab === "Positions" && <Positions onError={setError} />}
      {tab === "Employees" && <Employees onError={setError} />}
      {tab === "Roles" && <Roles onError={setError} />}
    </div>
  );
}

function useError(onError: (message: string | null) => void) {
  return (e: unknown) =>
    onError(e instanceof ApiError ? e.message : "Request failed — check your permissions");
}

function Organizations({ onError }: { onError: (m: string | null) => void }) {
  const fail = useError(onError);
  const [rows, setRows] = useState<OrganizationResponse[]>([]);
  const [name, setName] = useState("");

  const reload = useCallback(() => {
    api.get<OrganizationResponse[]>("/api/v2/identity/organizations").then(setRows).catch(fail);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(reload, [reload]);

  const create = async () => {
    try {
      await api.post("/api/v2/identity/organizations", { name });
      setName("");
      onError(null);
      reload();
    } catch (e) {
      fail(e);
    }
  };

  return (
    <Card title="Organizations">
      <div className="mb-4 flex items-end gap-2">
        <div className="flex-1">
          <Input label="New organization name" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <Button onClick={create}>Create</Button>
      </div>
      {rows.length === 0 && <EmptyState message="No organizations yet." />}
      <ul className="divide-y divide-slate-100">
        {rows.map((row) => (
          <li key={row.id} className="flex items-center justify-between py-2.5 text-sm">
            <span className="font-medium text-slate-700">{row.name}</span>
            <span className="flex items-center gap-3">
              <code className="text-xs text-slate-400">{row.id}</code>
              <StatusBadge status={row.status} />
              {row.status === "ACTIVE" ? (
                <Button
                  variant="danger"
                  onClick={async () => {
                    try {
                      await api.patch(`/api/v2/identity/organizations/${row.id}/debar`);
                      onError(null);
                      reload();
                    } catch (e) {
                      fail(e);
                    }
                  }}
                >
                  Debar
                </Button>
              ) : (
                <Button
                  variant="secondary"
                  onClick={async () => {
                    try {
                      await api.patch(`/api/v2/identity/organizations/${row.id}/activate`);
                      onError(null);
                      reload();
                    } catch (e) {
                      fail(e);
                    }
                  }}
                >
                  Activate
                </Button>
              )}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function Departments({ onError }: { onError: (m: string | null) => void }) {
  const fail = useError(onError);
  const [organizations, setOrganizations] = useState<OrganizationResponse[]>([]);
  const [organizationId, setOrganizationId] = useState("");
  const [rows, setRows] = useState<DepartmentResponse[]>([]);
  const [name, setName] = useState("");
  const [prefix, setPrefix] = useState("");

  useEffect(() => {
    api
      .get<OrganizationResponse[]>("/api/v2/identity/organizations")
      .then((orgs) => {
        setOrganizations(orgs);
        if (orgs[0]) setOrganizationId(orgs[0].id);
      })
      .catch(fail);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const reload = useCallback(() => {
    if (!organizationId) return;
    api
      .get<DepartmentResponse[]>(`/api/v2/identity/departments?organizationId=${organizationId}`)
      .then(setRows)
      .catch(fail);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [organizationId]);
  useEffect(reload, [reload]);

  const create = async () => {
    try {
      await api.post("/api/v2/identity/departments", {
        organizationId,
        name,
        attributes: prefix ? { referenceNumberPrefix: prefix } : {},
      });
      setName("");
      setPrefix("");
      onError(null);
      reload();
    } catch (e) {
      fail(e);
    }
  };

  return (
    <Card title="Departments">
      <div className="mb-4 grid gap-2 sm:grid-cols-4">
        <label className="block text-sm sm:col-span-1">
          <span className="mb-1 block font-medium text-slate-600">Organization</span>
          <select
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            value={organizationId}
            onChange={(e) => setOrganizationId(e.target.value)}
          >
            {organizations.map((org) => (
              <option key={org.id} value={org.id}>
                {org.name}
              </option>
            ))}
          </select>
        </label>
        <Input label="Department name" value={name} onChange={(e) => setName(e.target.value)} />
        <Input label="Letter prefix (e.g. HR)" value={prefix} onChange={(e) => setPrefix(e.target.value)} />
        <div className="flex items-end">
          <Button onClick={create}>Create</Button>
        </div>
      </div>
      {rows.length === 0 && <EmptyState message="No departments in this organization." />}
      <ul className="divide-y divide-slate-100">
        {rows.map((row) => (
          <li key={row.id} className="flex items-center justify-between py-2.5 text-sm">
            <span className="font-medium text-slate-700">
              {row.name}
              {typeof row.attributes.referenceNumberPrefix === "string" && (
                <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-500">
                  {row.attributes.referenceNumberPrefix}
                </span>
              )}
            </span>
            <code className="text-xs text-slate-400">{row.id}</code>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function Positions({ onError }: { onError: (m: string | null) => void }) {
  const fail = useError(onError);
  const [departmentId, setDepartmentId] = useState("");
  const [rows, setRows] = useState<PositionResponse[]>([]);
  const [title, setTitle] = useState("");
  const [reportsTo, setReportsTo] = useState("");

  const load = async () => {
    if (!departmentId) return;
    try {
      setRows(await api.get<PositionResponse[]>(`/api/v2/identity/positions?departmentId=${departmentId}`));
      onError(null);
    } catch (e) {
      fail(e);
    }
  };

  const create = async () => {
    try {
      await api.post("/api/v2/identity/positions", {
        departmentId,
        title,
        reportsToPositionId: reportsTo || null,
      });
      setTitle("");
      setReportsTo("");
      onError(null);
      load();
    } catch (e) {
      fail(e);
    }
  };

  return (
    <Card title="Positions (the reporting line is the approval route)">
      <div className="mb-4 grid gap-2 sm:grid-cols-4">
        <Input label="Department ID" value={departmentId} onChange={(e) => setDepartmentId(e.target.value)} />
        <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <Input label="Reports to (position ID)" value={reportsTo} onChange={(e) => setReportsTo(e.target.value)} />
        <div className="flex items-end gap-2">
          <Button variant="secondary" onClick={load}>
            Load
          </Button>
          <Button onClick={create}>Create</Button>
        </div>
      </div>
      {rows.length === 0 && <EmptyState message="Enter a department ID and load its positions." />}
      <ul className="divide-y divide-slate-100">
        {rows.map((row) => (
          <li key={row.id} className="flex items-center justify-between py-2.5 text-sm">
            <span className="font-medium text-slate-700">{row.title}</span>
            <span className="flex items-center gap-3 text-xs text-slate-400">
              <code>{row.id}</code>
              {row.reportsToPositionId && <span>↑ {row.reportsToPositionId.slice(0, 8)}…</span>}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function Employees({ onError }: { onError: (m: string | null) => void }) {
  const fail = useError(onError);
  const [rows, setRows] = useState<EmployeeResponse[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [assigning, setAssigning] = useState<EmployeeResponse | null>(null);
  const [positionId, setPositionId] = useState("");
  const [accountEmail, setAccountEmail] = useState("");
  const [accountPassword, setAccountPassword] = useState("");
  const [assignments, setAssignments] = useState<AssignmentResponse[]>([]);

  const reload = useCallback(() => {
    api.get<EmployeeResponse[]>("/api/v2/identity/employees").then(setRows).catch(fail);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(reload, [reload]);

  const create = async () => {
    try {
      await api.post("/api/v2/identity/employees", {
        displayName: name,
        attributes: email ? { email } : {},
      });
      setName("");
      setEmail("");
      onError(null);
      reload();
    } catch (e) {
      fail(e);
    }
  };

  const openAssign = async (employee: EmployeeResponse) => {
    setAssigning(employee);
    setAccountEmail(typeof employee.attributes.email === "string" ? employee.attributes.email : "");
    try {
      setAssignments(
        await api.get<AssignmentResponse[]>(`/api/v2/identity/employees/${employee.id}/assignments`),
      );
    } catch {
      setAssignments([]);
    }
  };

  const assign = async () => {
    if (!assigning) return;
    try {
      await api.post(`/api/v2/identity/employees/${assigning.id}/assignments`, { positionId });
      setPositionId("");
      onError(null);
      openAssign(assigning);
    } catch (e) {
      fail(e);
    }
  };

  const createAccount = async () => {
    if (!assigning) return;
    try {
      await api.post("/api/v2/identity/auth/register", {
        employeeId: assigning.id,
        email: accountEmail,
        password: accountPassword,
      });
      setAccountPassword("");
      onError(null);
    } catch (e) {
      fail(e);
    }
  };

  return (
    <Card title="Employees">
      <div className="mb-4 grid gap-2 sm:grid-cols-3">
        <Input label="Full name" value={name} onChange={(e) => setName(e.target.value)} />
        <Input label="Email (attribute)" value={email} onChange={(e) => setEmail(e.target.value)} />
        <div className="flex items-end">
          <Button onClick={create}>Create</Button>
        </div>
      </div>
      {rows.length === 0 && <EmptyState message="No employees yet." />}
      <ul className="divide-y divide-slate-100">
        {rows.map((row) => (
          <li key={row.id} className="flex items-center justify-between py-2.5 text-sm">
            <span className="font-medium text-slate-700">
              {row.displayName}
              {!row.active && <span className="ml-2 text-xs text-rose-500">(inactive)</span>}
            </span>
            <span className="flex items-center gap-2">
              <code className="text-xs text-slate-400">{row.id.slice(0, 8)}…</code>
              <Button
                variant="ghost"
                onClick={async () => {
                  try {
                    await api.patch(
                      `/api/v2/identity/employees/${row.id}/${row.active ? "deactivate" : "activate"}`,
                    );
                    onError(null);
                    reload();
                  } catch (e) {
                    fail(e);
                  }
                }}
              >
                {row.active ? "Deactivate" : "Activate"}
              </Button>
              <Button variant="secondary" onClick={() => openAssign(row)}>
                Manage
              </Button>
            </span>
          </li>
        ))}
      </ul>

      {assigning && (
        <Modal title={`Manage ${assigning.displayName}`} onClose={() => setAssigning(null)}>
          <div className="space-y-5">
            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                Position assignments
              </h4>
              {assignments.length === 0 && (
                <p className="text-sm text-slate-400">No assignments yet.</p>
              )}
              <ul className="mb-2 space-y-1 text-sm text-slate-600">
                {assignments.map((assignment) => (
                  <li key={assignment.id} className="flex justify-between">
                    <code className="text-xs">{assignment.positionId}</code>
                    <StatusBadge status={assignment.status} />
                  </li>
                ))}
              </ul>
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <Input
                    label="Position ID"
                    value={positionId}
                    onChange={(e) => setPositionId(e.target.value)}
                  />
                </div>
                <Button onClick={assign}>Assign</Button>
              </div>
            </div>
            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                Login account
              </h4>
              <div className="space-y-2">
                <Input
                  label="Email"
                  value={accountEmail}
                  onChange={(e) => setAccountEmail(e.target.value)}
                />
                <Input
                  label="Initial password"
                  type="password"
                  value={accountPassword}
                  onChange={(e) => setAccountPassword(e.target.value)}
                />
                <Button className="w-full" onClick={createAccount}>
                  Create account
                </Button>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </Card>
  );
}

function Roles({ onError }: { onError: (m: string | null) => void }) {
  const fail = useError(onError);
  const [rows, setRows] = useState<RoleResponse[]>([]);
  const [name, setName] = useState("");
  const [permissions, setPermissions] = useState("");
  const [assignRole, setAssignRole] = useState<RoleResponse | null>(null);
  const [subjectType, setSubjectType] = useState("POSITION");
  const [subjectId, setSubjectId] = useState("");

  const reload = useCallback(() => {
    api.get<RoleResponse[]>("/api/v2/identity/roles").then(setRows).catch(fail);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(reload, [reload]);

  const create = async () => {
    try {
      await api.post("/api/v2/identity/roles", {
        name,
        permissions: permissions.split(",").map((p) => p.trim()).filter(Boolean),
      });
      setName("");
      setPermissions("");
      onError(null);
      reload();
    } catch (e) {
      fail(e);
    }
  };

  const assign = async () => {
    if (!assignRole) return;
    try {
      await api.post(`/api/v2/identity/roles/${assignRole.id}/assignments`, {
        subjectType,
        subjectId,
      });
      setSubjectId("");
      setAssignRole(null);
      onError(null);
    } catch (e) {
      fail(e);
    }
  };

  return (
    <Card title="Roles & permissions">
      <div className="mb-4 grid gap-2 sm:grid-cols-3">
        <Input label="Role name" value={name} onChange={(e) => setName(e.target.value)} />
        <Input
          label="Permissions (comma-separated, * = all)"
          value={permissions}
          onChange={(e) => setPermissions(e.target.value)}
          placeholder="letters.dispatch, identity.structure.manage"
        />
        <div className="flex items-end">
          <Button onClick={create}>Create</Button>
        </div>
      </div>
      {rows.length === 0 && <EmptyState message="No roles yet." />}
      <ul className="divide-y divide-slate-100">
        {rows.map((row) => (
          <li key={row.id} className="flex items-center justify-between py-2.5 text-sm">
            <span>
              <span className="font-medium text-slate-700">{row.name}</span>
              <span className="ml-2 text-xs text-slate-400">{row.permissions.join(", ")}</span>
            </span>
            <Button variant="secondary" onClick={() => setAssignRole(row)}>
              Assign
            </Button>
          </li>
        ))}
      </ul>

      {assignRole && (
        <Modal title={`Assign role: ${assignRole.name}`} onClose={() => setAssignRole(null)}>
          <div className="space-y-4">
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-slate-600">Subject type</span>
              <select
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                value={subjectType}
                onChange={(e) => setSubjectType(e.target.value)}
              >
                <option value="POSITION">Position (inherited by holders)</option>
                <option value="EMPLOYEE">Employee (personal grant)</option>
              </select>
            </label>
            <Input label="Subject ID" value={subjectId} onChange={(e) => setSubjectId(e.target.value)} />
            <Button className="w-full" onClick={assign}>
              Assign role
            </Button>
          </div>
        </Modal>
      )}
    </Card>
  );
}
