"use client";

import { useEffect, useState } from "react";
import {
  api,
  type DepartmentResponse,
  type OrganizationResponse,
  type PositionResponse,
} from "@/lib/api";

/**
 * Organization → department → position drill-down picker, replacing raw-ID
 * inputs. Single-select returns one id; multi-select returns a list.
 */
export function PositionPicker({
  multi = false,
  selected,
  onChange,
}: {
  multi?: boolean;
  selected: string[];
  onChange: (positionIds: string[], labels: Record<string, string>) => void;
}) {
  const [organizations, setOrganizations] = useState<OrganizationResponse[]>([]);
  const [departments, setDepartments] = useState<DepartmentResponse[]>([]);
  const [positions, setPositions] = useState<PositionResponse[]>([]);
  const [organizationId, setOrganizationId] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [labels, setLabels] = useState<Record<string, string>>({});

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
    api
      .get<DepartmentResponse[]>(`/api/v2/identity/departments?organizationId=${organizationId}`)
      .then((rows) => {
        setDepartments(rows);
        if (rows[0]) setDepartmentId(rows[0].id);
        else {
          setDepartmentId("");
          setPositions([]);
        }
      })
      .catch(() => {});
  }, [organizationId]);

  useEffect(() => {
    if (!departmentId) return;
    api
      .get<PositionResponse[]>(`/api/v2/identity/positions?departmentId=${departmentId}`)
      .then(setPositions)
      .catch(() => {});
  }, [departmentId]);

  const toggle = (position: PositionResponse) => {
    const nextLabels = { ...labels, [position.id]: position.title };
    setLabels(nextLabels);
    if (multi) {
      const next = selected.includes(position.id)
        ? selected.filter((id) => id !== position.id)
        : [...selected, position.id];
      onChange(next, nextLabels);
    } else {
      onChange([position.id], nextLabels);
    }
  };

  return (
    <div className="space-y-2 rounded-xl border border-outline bg-white p-3 shadow-sm">
      <div className="grid grid-cols-2 gap-2">
        <select
          className="h-9 rounded-lg border border-outline bg-white px-2 text-sm text-ink outline-none transition-all hover:border-slate-300 focus:border-primary-500 focus:shadow-glow"
          value={organizationId}
          onChange={(e) => setOrganizationId(e.target.value)}
        >
          {organizations.map((org) => (
            <option key={org.id} value={org.id}>
              {org.name}
            </option>
          ))}
        </select>
        <select
          className="h-9 rounded-lg border border-outline bg-white px-2 text-sm text-ink outline-none transition-all hover:border-slate-300 focus:border-primary-500 focus:shadow-glow"
          value={departmentId}
          onChange={(e) => setDepartmentId(e.target.value)}
        >
          {departments.map((dept) => (
            <option key={dept.id} value={dept.id}>
              {dept.name}
            </option>
          ))}
        </select>
      </div>
      <div className="max-h-40 space-y-1 overflow-y-auto">
        {positions.length === 0 && (
          <p className="py-2 text-center text-xs text-slate-400">No positions here.</p>
        )}
        {positions.map((position) => {
          const isSelected = selected.includes(position.id);
          return (
            <button
              key={position.id}
              type="button"
              onClick={() => toggle(position)}
              className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                isSelected
                  ? "bg-primary-50 font-medium text-primary-800"
                  : "text-ink-soft hover:bg-slate-50 hover:text-ink"
              }`}
            >
              {position.title}
              {isSelected && <span className="text-xs text-primary-600">✓</span>}
            </button>
          );
        })}
      </div>
      {selected.length > 0 && (
        <p className="text-xs text-ink-soft">
          Selected: {selected.map((id) => labels[id] ?? id.slice(0, 8)).join(", ")}
        </p>
      )}
    </div>
  );
}
