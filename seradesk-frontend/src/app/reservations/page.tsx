"use client";

import { useCallback, useEffect, useState } from "react";
import { api, ApiError, type BookingResponse, type ResourceResponse } from "@/lib/api";
import {
  Button,
  Card,
  EmptyState,
  ErrorNote,
  Input,
  Modal,
  StatusBadge,
  formatDate,
  ConfirmDialog,
} from "@/components/ui";
import { useToast } from "@/lib/toast";

export default function ReservationsPage() {
  const [resources, setResources] = useState<ResourceResponse[]>([]);
  const [myBookings, setMyBookings] = useState<BookingResponse[]>([]);
  const [schedule, setSchedule] = useState<{ resource: ResourceResponse; rows: BookingResponse[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [booking, setBooking] = useState<ResourceResponse | null>(null);
  const [creatingResource, setCreatingResource] = useState(false);
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [purpose, setPurpose] = useState("");
  const [resourceName, setResourceName] = useState("");
  const [resourceType, setResourceType] = useState("MEETING_ROOM");
  const [busy, setBusy] = useState(false);
  const [cancelling, setCancelling] = useState<string | null>(null);
  const toast = useToast();

  const fail = (e: unknown) =>
    setError(e instanceof ApiError ? e.message : "Request failed");

  const reload = useCallback(() => {
    api.get<ResourceResponse[]>("/api/v2/reservations/resources").then(setResources).catch(fail);
    api.get<BookingResponse[]>("/api/v2/reservations/bookings/my").then(setMyBookings).catch(fail);
  }, []);
  useEffect(reload, [reload]);

  const book = async () => {
    if (!booking) return;
    setBusy(true);
    setError(null);
    try {
      await api.post("/api/v2/reservations/bookings", {
        resourceId: booking.id,
        startTime: new Date(start).toISOString(),
        endTime: new Date(end).toISOString(),
        purpose,
      });
      setBooking(null);
      setPurpose("");
      toast.success("Booked — the slot is yours");
      reload();
    } catch (e) {
      fail(e);
    } finally {
      setBusy(false);
    }
  };

  const createResource = async () => {
    setBusy(true);
    setError(null);
    try {
      await api.post("/api/v2/reservations/resources", {
        name: resourceName,
        resourceType,
      });
      setCreatingResource(false);
      setResourceName("");
      reload();
    } catch (e) {
      fail(e);
    } finally {
      setBusy(false);
    }
  };

  const showSchedule = async (resource: ResourceResponse) => {
    try {
      const rows = await api.get<BookingResponse[]>(
        `/api/v2/reservations/resources/${resource.id}/schedule`,
      );
      setSchedule({ resource, rows });
    } catch (e) {
      fail(e);
    }
  };

  const cancel = async (id: string) => {
    try {
      await api.patch(`/api/v2/reservations/bookings/${id}/cancel`);
      reload();
    } catch (e) {
      fail(e);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-[22px] font-normal text-ink">Reservations</h1>
        <Button variant="secondary" onClick={() => setCreatingResource(true)}>
          New resource
        </Button>
      </div>
      <ErrorNote message={error} />

      <Card title="Bookable resources">
        {resources.length === 0 && <EmptyState message="No resources registered yet." />}
        <ul className="divide-y divide-slate-100">
          {resources.map((resource) => (
            <li key={resource.id} className="flex items-center justify-between py-2.5 text-sm">
              <span className="font-medium text-slate-700">
                {resource.name}
                <span className="ml-2 text-xs text-slate-400">{resource.resourceType}</span>
                {!resource.active && <span className="ml-2 text-xs text-rose-500">(inactive)</span>}
              </span>
              <span className="flex gap-2">
                <Button variant="secondary" onClick={() => showSchedule(resource)}>
                  Schedule
                </Button>
                <Button onClick={() => setBooking(resource)} disabled={!resource.active}>
                  Book
                </Button>
              </span>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="My bookings">
        {myBookings.length === 0 && <EmptyState message="You have no bookings." />}
        <ul className="divide-y divide-slate-100">
          {myBookings.map((row) => (
            <li key={row.id} className="flex items-center justify-between py-2.5 text-sm">
              <span className="text-slate-700">
                {row.purpose || "(no purpose)"}
                <span className="ml-2 text-xs text-slate-400">
                  {formatDate(row.startTime)} → {formatDate(row.endTime)}
                </span>
              </span>
              <span className="flex items-center gap-2">
                <StatusBadge status={row.status} />
                {row.status === "CONFIRMED" && (
                  <Button variant="danger" onClick={() => setCancelling(row.id)}>
                    Cancel
                  </Button>
                )}
              </span>
            </li>
          ))}
        </ul>
      </Card>

      {booking && (
        <Modal title={`Book ${booking.name}`} onClose={() => setBooking(null)}>
          <div className="space-y-4">
            <Input
              label="Start"
              type="datetime-local"
              value={start}
              onChange={(e) => setStart(e.target.value)}
            />
            <Input label="End" type="datetime-local" value={end} onChange={(e) => setEnd(e.target.value)} />
            <Input label="Purpose" value={purpose} onChange={(e) => setPurpose(e.target.value)} />
            <ErrorNote message={error} />
            <Button className="w-full" onClick={book} disabled={busy}>
              {busy ? "Booking…" : "Confirm booking"}
            </Button>
            <p className="text-xs text-slate-400">
              Overlapping bookings are rejected by the database itself — if the slot is taken you
              will get a conflict.
            </p>
          </div>
        </Modal>
      )}

      {creatingResource && (
        <Modal title="New bookable resource" onClose={() => setCreatingResource(false)}>
          <div className="space-y-4">
            <Input
              label="Name"
              value={resourceName}
              onChange={(e) => setResourceName(e.target.value)}
            />
            <Input
              label="Type"
              value={resourceType}
              onChange={(e) => setResourceType(e.target.value)}
              placeholder="MEETING_ROOM, VEHICLE, VENUE…"
            />
            <ErrorNote message={error} />
            <Button className="w-full" onClick={createResource} disabled={busy}>
              {busy ? "Creating…" : "Create resource"}
            </Button>
          </div>
        </Modal>
      )}

      {cancelling && (
        <ConfirmDialog
          title="Cancel this booking?"
          message="The time slot is released immediately and anyone can book it."
          confirmLabel="Cancel booking"
          onConfirm={async () => {
            await cancel(cancelling);
            toast.success("Booking cancelled — slot released");
          }}
          onClose={() => setCancelling(null)}
        />
      )}

      {schedule && (
        <Modal title={`Schedule: ${schedule.resource.name}`} onClose={() => setSchedule(null)}>
          {schedule.rows.length === 0 && <EmptyState message="No bookings for this resource." />}
          <ul className="divide-y divide-slate-100">
            {schedule.rows.map((row) => (
              <li key={row.id} className="flex items-center justify-between py-2 text-sm">
                <span className="text-slate-600">
                  {formatDate(row.startTime)} → {formatDate(row.endTime)}
                  <span className="ml-2 text-xs text-slate-400">{row.purpose}</span>
                </span>
                <StatusBadge status={row.status} />
              </li>
            ))}
          </ul>
        </Modal>
      )}
    </div>
  );
}
