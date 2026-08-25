"use client";

import { useCallback, useEffect, useState } from "react";
import { api, ApiError, type NotificationResponse } from "@/lib/api";
import { Button, Card, EmptyState, ErrorNote, ListSkeleton, TimeAgo } from "@/components/ui";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationResponse[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(() => {
    api
      .get<NotificationResponse[]>("/api/v2/notifications/my")
      .then(setNotifications)
      .catch((e) => setError(e instanceof ApiError ? e.message : "Failed to load notifications"));
  }, []);

  useEffect(reload, [reload]);

  // Optimistic: flip locally right away, roll back if the server disagrees.
  const markRead = async (id: string) => {
    const previous = notifications;
    setNotifications(
      (prev) => prev?.map((n) => (n.id === id ? { ...n, read: true } : n)) ?? prev,
    );
    try {
      await api.patch(`/api/v2/notifications/${id}/read`);
    } catch (e) {
      setNotifications(previous);
      setError(e instanceof ApiError ? e.message : "Could not mark as read");
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-[22px] font-normal text-ink">Notifications</h1>
      <ErrorNote message={error} />
      <Card>
        {notifications === null && (
          <p className="py-6 text-center text-sm text-slate-400">Loading…</p>
        )}
        {notifications?.length === 0 && <EmptyState message="Nothing yet." />}
        <ul className="divide-y divide-slate-100">
          {notifications?.map((notification) => (
            <li
              key={notification.id}
              className={`flex items-center justify-between gap-3 py-3 ${
                notification.read ? "opacity-50" : ""
              }`}
            >
              <div>
                <p className="text-sm font-medium text-slate-700">{notification.eventName}</p>
                <p className="text-xs text-slate-400"><TimeAgo iso={notification.createdAt} /></p>
              </div>
              {!notification.read && (
                <Button variant="ghost" onClick={() => markRead(notification.id)}>
                  Mark read
                </Button>
              )}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
