"use client";

import { useCallback, useEffect, useState } from "react";
import { api, ApiError, type NotificationResponse } from "@/lib/api";
import { Button, Card, EmptyState, ErrorNote, ListSkeleton, PageTitle, TimeAgo } from "@/components/ui";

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
      <div>
        <PageTitle>Notifications</PageTitle>
        <p className="mt-1 text-sm text-ink-soft">Events from the letters and identity streams.</p>
      </div>
      <ErrorNote message={error} />
      <Card>
        {notifications === null && <ListSkeleton rows={5} />}
        {notifications?.length === 0 && <EmptyState message="Nothing yet." />}
        <ul className="divide-y divide-slate-100">
          {notifications?.map((notification) => (
            <li
              key={notification.id}
              className={`flex items-center justify-between gap-3 py-3 ${
                notification.read ? "opacity-50" : ""
              }`}
            >
              <div className="flex items-start gap-2.5">
                <span
                  className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                    notification.read ? "bg-slate-200" : "bg-primary-500"
                  }`}
                />
                <div>
                  <p className="text-sm font-medium text-ink">{notification.eventName}</p>
                  <p className="text-xs text-slate-400"><TimeAgo iso={notification.createdAt} /></p>
                </div>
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
