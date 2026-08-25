"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Building2, Plus, UserRound } from "lucide-react";
import {
  api,
  ApiError,
  type DepartmentResponse,
  type PositionResponse,
} from "@/lib/api";
import { useToast } from "@/lib/toast";
import { AttributesEditor } from "@/components/AttributesEditor";
import {
  Button,
  Card,
  EmptyState,
  ErrorNote,
  Input,
  ListSkeleton,
  Modal,
  Select,
} from "@/components/ui";

export default function DepartmentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const toast = useToast();
  const [department, setDepartment] = useState<DepartmentResponse | null>(null);
  const [subtree, setSubtree] = useState<DepartmentResponse[]>([]);
  const [positions, setPositions] = useState<PositionResponse[] | null>(null);
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState("");
  const [reportsToId, setReportsToId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const fail = (e: unknown) => setError(e instanceof ApiError ? e.message : "Request failed");

  const reload = useCallback(async () => {
    try {
      setDepartment(await api.get<DepartmentResponse>(`/api/v2/identity/departments/${id}`));
      api
        .get<DepartmentResponse[]>(`/api/v2/identity/departments/${id}/subtree`)
        .then((rows) => setSubtree(rows.filter((row) => row.id !== id)))
        .catch(() => {});
      api
        .get<PositionResponse[]>(`/api/v2/identity/positions?departmentId=${id}`)
        .then(setPositions)
        .catch(() => setPositions([]));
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

  if (!department) {
    return (
      <div className="space-y-4">
        <ErrorNote message={error} />
        <ListSkeleton rows={5} />
      </div>
    );
  }

  const prefix = department.attributes.referenceNumberPrefix;

  return (
    <div className="space-y-4">
      <Link
        href="/directory"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-soft hover:text-ink"
      >
        <ArrowLeft size={14} /> Directory
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
            <Building2 size={22} />
          </span>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-ink">{department.name}</h1>
            <p className="mt-0.5 text-sm text-ink-soft">
              {typeof prefix === "string" && prefix
                ? `Letters numbered ${prefix}/0001/… by Ethiopian year`
                : "No reference-number prefix set — add referenceNumberPrefix below"}
            </p>
          </div>
        </div>
        <Button onClick={() => setCreating(true)}>
          <Plus size={15} /> New position
        </Button>
      </div>
      <ErrorNote message={error} />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Positions">
          {positions === null && <ListSkeleton rows={3} />}
          {positions?.length === 0 && <EmptyState message="No positions yet." />}
          <ul className="space-y-2">
            {positions?.map((position) => (
              <li key={position.id}>
                <Link
                  href={`/identity/positions/${position.id}`}
                  className="flex items-center gap-2.5 rounded-lg border border-outline px-3 py-2.5 text-sm font-medium text-ink shadow-sm transition-all hover:border-primary-400"
                >
                  <UserRound size={15} className="text-primary-600" />
                  <span className="flex-1">{position.title}</span>
                  {!position.reportsToPositionId && (
                    <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
                      TOP OF CHAIN
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </Card>

        <div className="space-y-4">
          <Card title="Department attributes (prefix, escalation SLAs…)">
            <AttributesEditor
              attributes={department.attributes}
              busy={busy}
              hint="referenceNumberPrefix, escalationHours…"
              onSave={(next) =>
                act(
                  () => api.put(`/api/v2/identity/departments/${id}/attributes`, next),
                  "Attributes saved",
                )
              }
            />
          </Card>
          {subtree.length > 0 && (
            <Card title="Sub-departments">
              <ul className="space-y-2">
                {subtree.map((child) => (
                  <li key={child.id}>
                    <Link
                      href={`/identity/departments/${child.id}`}
                      className="flex items-center gap-2.5 rounded-lg border border-outline px-3 py-2.5 text-sm font-medium text-ink shadow-sm transition-all hover:border-primary-400"
                    >
                      <Building2 size={15} className="text-slate-400" /> {child.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </div>

      {creating && (
        <Modal title={`New position in ${department.name}`} onClose={() => setCreating(false)}>
          <div className="space-y-4">
            <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
            <Select
              label="Reports to"
              value={reportsToId}
              onChange={(e) => setReportsToId(e.target.value)}
            >
              <option value="">No manager (top of the chain)</option>
              {positions?.map((position) => (
                <option key={position.id} value={position.id}>
                  {position.title}
                </option>
              ))}
            </Select>
            <ErrorNote message={error} />
            <Button
              className="w-full"
              disabled={busy || !title.trim()}
              onClick={() =>
                act(
                  () =>
                    api.post("/api/v2/identity/positions", {
                      departmentId: id,
                      title,
                      reportsToPositionId: reportsToId || null,
                    }),
                  "Position created",
                ).then(() => {
                  setCreating(false);
                  setTitle("");
                  setReportsToId("");
                })
              }
            >
              Create position
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
