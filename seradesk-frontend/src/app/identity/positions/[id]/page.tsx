"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ArrowUpRight, UserRound } from "lucide-react";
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
  ListSkeleton,
  Modal,
  Select,
} from "@/components/ui";

export default function PositionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const toast = useToast();
  const [position, setPosition] = useState<PositionResponse | null>(null);
  const [department, setDepartment] = useState<DepartmentResponse | null>(null);
  const [reportsTo, setReportsTo] = useState<PositionResponse | null>(null);
  const [directReports, setDirectReports] = useState<PositionResponse[] | null>(null);
  const [peers, setPeers] = useState<PositionResponse[]>([]);
  const [changingManager, setChangingManager] = useState(false);
  const [newManagerId, setNewManagerId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const fail = (e: unknown) => setError(e instanceof ApiError ? e.message : "Request failed");

  const reload = useCallback(async () => {
    try {
      const pos = await api.get<PositionResponse>(`/api/v2/identity/positions/${id}`);
      setPosition(pos);
      api
        .get<DepartmentResponse>(`/api/v2/identity/departments/${pos.departmentId}`)
        .then(setDepartment)
        .catch(() => {});
      if (pos.reportsToPositionId) {
        api
          .get<PositionResponse>(`/api/v2/identity/positions/${pos.reportsToPositionId}`)
          .then(setReportsTo)
          .catch(() => setReportsTo(null));
      } else {
        setReportsTo(null);
      }
      api
        .get<PositionResponse[]>(`/api/v2/identity/positions/${id}/direct-reports`)
        .then(setDirectReports)
        .catch(() => setDirectReports([]));
      api
        .get<PositionResponse[]>(`/api/v2/identity/positions?departmentId=${pos.departmentId}`)
        .then((rows) => setPeers(rows.filter((row) => row.id !== id)))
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

  if (!position) {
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
        href="/directory"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-soft hover:text-ink"
      >
        <ArrowLeft size={14} /> Directory
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
            <UserRound size={22} />
          </span>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-ink">{position.title}</h1>
            <p className="mt-0.5 text-sm text-ink-soft">
              in{" "}
              {department ? (
                <Link
                  href={`/identity/departments/${department.id}`}
                  className="font-medium text-ink hover:text-primary-700 hover:underline"
                >
                  {department.name}
                </Link>
              ) : (
                "…"
              )}{" "}
              · {position.active ? "active" : "inactive"}
            </p>
          </div>
        </div>
        <Button variant="secondary" onClick={() => setChangingManager(true)}>
          <ArrowUpRight size={14} /> Change reporting line
        </Button>
      </div>
      <ErrorNote message={error} />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Reporting line (the approval route)">
          <div className="space-y-2 text-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Reports to</p>
            {reportsTo ? (
              <Link
                href={`/identity/positions/${reportsTo.id}`}
                className="flex items-center gap-2.5 rounded-lg border border-outline px-3 py-2.5 font-medium text-ink shadow-sm transition-all hover:border-primary-400"
              >
                <UserRound size={15} className="text-primary-600" /> {reportsTo.title}
              </Link>
            ) : (
              <p className="rounded-lg border border-dashed border-slate-300 px-3 py-2.5 text-ink-soft">
                Top of the chain — letters submitted here are auto-approved.
              </p>
            )}
            <p className="pt-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Direct reports
            </p>
            {directReports === null && <ListSkeleton rows={2} />}
            {directReports?.length === 0 && (
              <p className="text-ink-soft">No positions report here.</p>
            )}
            {directReports?.map((report) => (
              <Link
                key={report.id}
                href={`/identity/positions/${report.id}`}
                className="flex items-center gap-2.5 rounded-lg border border-outline px-3 py-2.5 font-medium text-ink shadow-sm transition-all hover:border-primary-400"
              >
                <UserRound size={15} className="text-slate-400" /> {report.title}
              </Link>
            ))}
          </div>
        </Card>

        <Card title="Position attributes">
          <AttributesEditor
            attributes={position.attributes}
            busy={busy}
            hint="grade, jobFamily, seatCount…"
            onSave={(next) =>
              act(() => api.put(`/api/v2/identity/positions/${id}/attributes`, next), "Attributes saved")
            }
          />
        </Card>
      </div>

      {changingManager && (
        <Modal title="Change reporting line" onClose={() => setChangingManager(false)}>
          <div className="space-y-4">
            <p className="text-sm leading-6 text-ink-soft">
              The reporting line decides who approves letters submitted from this position. Pick a
              new manager within the same department, or clear it to make this the top of the chain.
            </p>
            <Select value={newManagerId} onChange={(e) => setNewManagerId(e.target.value)}>
              <option value="">No manager (top of the chain)</option>
              {peers.map((peer) => (
                <option key={peer.id} value={peer.id}>
                  {peer.title}
                </option>
              ))}
            </Select>
            <ErrorNote message={error} />
            <Button
              className="w-full"
              disabled={busy}
              onClick={() =>
                act(
                  () =>
                    api.patch(`/api/v2/identity/positions/${id}/reports-to`, {
                      reportsToPositionId: newManagerId || null,
                    }),
                  "Reporting line updated",
                ).then(() => setChangingManager(false))
              }
            >
              Update reporting line
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
