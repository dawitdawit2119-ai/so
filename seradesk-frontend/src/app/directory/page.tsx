"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Building2, ChevronRight, Landmark, UserRound } from "lucide-react";
import {
  api,
  type DepartmentResponse,
  type OrganizationResponse,
  type PositionResponse,
} from "@/lib/api";
import { Card, EmptyState, ListSkeleton, PageTitle, Select } from "@/components/ui";

function PositionNode({
  position,
  childrenOf,
  depth,
}: {
  position: PositionResponse;
  childrenOf: Map<string | null, PositionResponse[]>;
  depth: number;
}) {
  const children = childrenOf.get(position.id) ?? [];
  return (
    <div className={depth > 0 ? "ml-5 border-l border-slate-200 pl-4" : ""}>
      <Link
        href={`/identity/positions/${position.id}`}
        className="group my-1 flex items-center gap-2.5 rounded-lg border border-outline bg-white px-3 py-2 text-sm shadow-sm transition-all hover:border-primary-400 hover:shadow-glow"
      >
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary-50 text-primary-600">
          <UserRound size={14} />
        </span>
        <span className="flex-1 font-medium text-ink">{position.title}</span>
        {children.length > 0 && (
          <span className="text-[10px] font-semibold text-slate-400">
            {children.length} report{children.length > 1 ? "s" : ""}
          </span>
        )}
        <ChevronRight size={14} className="text-slate-300 group-hover:text-primary-500" />
      </Link>
      {children.map((child) => (
        <PositionNode key={child.id} position={child} childrenOf={childrenOf} depth={depth + 1} />
      ))}
    </div>
  );
}

export default function DirectoryPage() {
  const [organizations, setOrganizations] = useState<OrganizationResponse[]>([]);
  const [organizationId, setOrganizationId] = useState("");
  const [departments, setDepartments] = useState<DepartmentResponse[] | null>(null);
  const [departmentId, setDepartmentId] = useState("");
  const [positions, setPositions] = useState<PositionResponse[] | null>(null);

  useEffect(() => {
    api
      .get<OrganizationResponse[]>("/api/v2/identity/organizations")
      .then((orgs) => {
        setOrganizations(orgs);
        if (orgs[0]) setOrganizationId(orgs[0].id);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!organizationId) return;
    setDepartments(null);
    api
      .get<DepartmentResponse[]>(`/api/v2/identity/departments?organizationId=${organizationId}`)
      .then((rows) => {
        setDepartments(rows);
        setDepartmentId((current) => (rows.some((d) => d.id === current) ? current : rows[0]?.id ?? ""));
      })
      .catch(() => setDepartments([]));
  }, [organizationId]);

  useEffect(() => {
    if (!departmentId) {
      setPositions([]);
      return;
    }
    setPositions(null);
    api
      .get<PositionResponse[]>(`/api/v2/identity/positions?departmentId=${departmentId}`)
      .then(setPositions)
      .catch(() => setPositions([]));
  }, [departmentId]);

  // Departments form a tree via parentDepartmentId; positions via reportsToPositionId.
  const departmentChildren = useMemo(() => {
    const map = new Map<string | null, DepartmentResponse[]>();
    for (const dept of departments ?? []) {
      const key = dept.parentDepartmentId ?? null;
      map.set(key, [...(map.get(key) ?? []), dept]);
    }
    return map;
  }, [departments]);

  const positionChildren = useMemo(() => {
    const ids = new Set((positions ?? []).map((p) => p.id));
    const map = new Map<string | null, PositionResponse[]>();
    for (const position of positions ?? []) {
      // A reports-to outside this department renders as a root here.
      const key =
        position.reportsToPositionId && ids.has(position.reportsToPositionId)
          ? position.reportsToPositionId
          : null;
      map.set(key, [...(map.get(key) ?? []), position]);
    }
    return map;
  }, [positions]);

  const renderDepartment = (dept: DepartmentResponse, depth: number) => (
    <div key={dept.id} style={{ paddingLeft: depth * 12 }}>
      <button
        onClick={() => setDepartmentId(dept.id)}
        className={`my-0.5 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
          departmentId === dept.id
            ? "bg-primary-50 font-medium text-primary-800"
            : "text-ink-soft hover:bg-slate-50 hover:text-ink"
        }`}
      >
        <Building2 size={14} className={departmentId === dept.id ? "text-primary-600" : "text-slate-400"} />
        <span className="flex-1 truncate">{dept.name}</span>
      </button>
      {(departmentChildren.get(dept.id) ?? []).map((child) => renderDepartment(child, depth + 1))}
    </div>
  );

  const roots = positionChildren.get(null) ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <PageTitle>Directory</PageTitle>
          <p className="mt-1 text-sm text-ink-soft">
            The organization chart — reporting lines double as approval routes.
          </p>
        </div>
        <div className="w-64">
          <Select value={organizationId} onChange={(e) => setOrganizationId(e.target.value)}>
            {organizations.map((org) => (
              <option key={org.id} value={org.id}>
                {org.name}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {organizations.length === 0 && (
        <Card>
          <EmptyState message="No organizations yet — create one under Structure." />
        </Card>
      )}

      {organizations.length > 0 && (
        <div className="grid gap-4 lg:grid-cols-[260px,1fr]">
          <Card title="Departments">
            {departments === null && <ListSkeleton rows={4} />}
            {departments?.length === 0 && <EmptyState message="No departments." />}
            <div>
              {(departmentChildren.get(null) ?? []).map((dept) => renderDepartment(dept, 0))}
            </div>
          </Card>
          <Card
            title={
              departments?.find((d) => d.id === departmentId)?.name
                ? `Reporting lines — ${departments.find((d) => d.id === departmentId)!.name}`
                : "Reporting lines"
            }
            actions={
              departmentId ? (
                <Link
                  href={`/identity/departments/${departmentId}`}
                  className="flex items-center gap-1 text-[13px] font-medium text-primary-700 hover:underline"
                >
                  <Landmark size={13} /> Department settings
                </Link>
              ) : undefined
            }
          >
            {positions === null && <ListSkeleton rows={4} />}
            {positions?.length === 0 && (
              <EmptyState message="No positions in this department yet." />
            )}
            <div>
              {roots.map((position) => (
                <PositionNode
                  key={position.id}
                  position={position}
                  childrenOf={positionChildren}
                  depth={0}
                />
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
