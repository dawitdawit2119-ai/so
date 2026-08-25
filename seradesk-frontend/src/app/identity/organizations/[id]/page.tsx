"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Building2, Landmark, Plus } from "lucide-react";
import { api, ApiError, type DepartmentResponse, type OrganizationResponse } from "@/lib/api";
import { useToast } from "@/lib/toast";
import { AttributesEditor } from "@/components/AttributesEditor";
import {
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorNote,
  Input,
  ListSkeleton,
  Modal,
  Select,
  StatusBadge,
} from "@/components/ui";

export default function OrganizationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const toast = useToast();
  const [organization, setOrganization] = useState<OrganizationResponse | null>(null);
  const [departments, setDepartments] = useState<DepartmentResponse[] | null>(null);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [prefix, setPrefix] = useState("");
  const [parentId, setParentId] = useState("");
  const [confirmStatus, setConfirmStatus] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const fail = (e: unknown) => setError(e instanceof ApiError ? e.message : "Request failed");

  const reload = useCallback(async () => {
    try {
      setOrganization(await api.get<OrganizationResponse>(`/api/v2/identity/organizations/${id}`));
      api
        .get<DepartmentResponse[]>(`/api/v2/identity/departments?organizationId=${id}`)
        .then(setDepartments)
        .catch(() => setDepartments([]));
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

  if (!organization) {
    return (
      <div className="space-y-4">
        <ErrorNote message={error} />
        <ListSkeleton rows={5} />
      </div>
    );
  }

  const debarred = organization.status !== "ACTIVE";

  return (
    <div className="space-y-4">
      <Link
        href="/identity"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-soft hover:text-ink"
      >
        <ArrowLeft size={14} /> Structure
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
            <Landmark size={22} />
          </span>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-ink">{organization.name}</h1>
            <p className="mt-1 flex items-center gap-2 text-sm text-ink-soft">
              <StatusBadge status={organization.status} />
              {debarred && "— sign-ins for this organization are blocked"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={() => setCreating(true)}>
            <Plus size={15} /> New department
          </Button>
          <Button
            variant={debarred ? "primary" : "danger"}
            onClick={() => setConfirmStatus(true)}
            disabled={busy}
          >
            {debarred ? "Activate" : "Debar"}
          </Button>
        </div>
      </div>
      <ErrorNote message={error} />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Departments">
          {departments === null && <ListSkeleton rows={3} />}
          {departments?.length === 0 && <EmptyState message="No departments yet." />}
          <ul className="space-y-2">
            {departments?.map((department) => (
              <li key={department.id}>
                <Link
                  href={`/identity/departments/${department.id}`}
                  className="flex items-center gap-2.5 rounded-lg border border-outline px-3 py-2.5 text-sm font-medium text-ink shadow-sm transition-all hover:border-primary-400"
                >
                  <Building2 size={15} className="text-primary-600" />
                  <span className="flex-1">{department.name}</span>
                  {typeof department.attributes.referenceNumberPrefix === "string" && (
                    <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-500">
                      {department.attributes.referenceNumberPrefix}
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Organization attributes">
          <AttributesEditor
            attributes={organization.attributes}
            busy={busy}
            hint="taxId, address, region…"
            onSave={(next) =>
              act(
                () => api.put(`/api/v2/identity/organizations/${id}/attributes`, next),
                "Attributes saved",
              )
            }
          />
        </Card>
      </div>

      {creating && (
        <Modal title={`New department in ${organization.name}`} onClose={() => setCreating(false)}>
          <div className="space-y-4">
            <Input label="Department name" value={name} onChange={(e) => setName(e.target.value)} />
            <Input
              label="Letter prefix (e.g. HR)"
              value={prefix}
              onChange={(e) => setPrefix(e.target.value)}
            />
            <Select
              label="Parent department (optional)"
              value={parentId}
              onChange={(e) => setParentId(e.target.value)}
            >
              <option value="">None — top level</option>
              {departments?.map((department) => (
                <option key={department.id} value={department.id}>
                  {department.name}
                </option>
              ))}
            </Select>
            <ErrorNote message={error} />
            <Button
              className="w-full"
              disabled={busy || !name.trim()}
              onClick={() =>
                act(
                  () =>
                    api.post("/api/v2/identity/departments", {
                      organizationId: id,
                      parentDepartmentId: parentId || null,
                      name,
                      attributes: prefix ? { referenceNumberPrefix: prefix } : {},
                    }),
                  "Department created",
                ).then(() => {
                  setCreating(false);
                  setName("");
                  setPrefix("");
                  setParentId("");
                })
              }
            >
              Create department
            </Button>
          </div>
        </Modal>
      )}

      {confirmStatus && (
        <ConfirmDialog
          title={debarred ? "Activate this organization?" : "Debar this organization?"}
          message={
            debarred
              ? "People in this organization will be able to sign in again."
              : "All sign-ins for this organization will be blocked until it is activated again."
          }
          confirmLabel={debarred ? "Activate" : "Debar"}
          danger={!debarred}
          onConfirm={() =>
            act(
              () =>
                api.patch(`/api/v2/identity/organizations/${id}/${debarred ? "activate" : "debar"}`),
              debarred ? "Organization activated" : "Organization debarred",
            )
          }
          onClose={() => setConfirmStatus(false)}
        />
      )}
    </div>
  );
}
