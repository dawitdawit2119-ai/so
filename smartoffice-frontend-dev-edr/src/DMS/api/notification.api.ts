/* eslint-disable @typescript-eslint/no-explicit-any */
import axios from "axios";
import { dmsHttp } from "./dms.http";
import { withHeadersDMS } from "@/DMS/services/withHeaders";
import {
  DMS_NOTIFICATION_APP_KEY,
  type Notification,
  type NotificationListParams,
} from "@/DMS/types/notification";

const NOTIFICATION_BASE = "/api/dms-notifications";
const notificationHeaders = () => withHeadersDMS();

// ─── Response types ─────────────────────────────────────────────────────────

export type NotificationListResult = {
  items: Notification[];
  count: number;         // total available (for pagination)
  take: number;
  skip: number;
};

export type UnseenNotificationsResult = {
  items: Notification[];
  count: number;
};

// ─── GET /api/dms-notifications ──────────────────────────────────────────────────
// List in-app notifications for the DMS module only

export async function fetchNotifications(
  params?: NotificationListParams,
): Promise<NotificationListResult> {
  const take = params?.take ?? 20;
  const skip = params?.skip ?? 0;

  const { data } = await dmsHttp.get(NOTIFICATION_BASE, {
    params: {
      take,
      skip,
      orderBy: params?.orderBy ?? "createdAt:DESC",
    },
    headers: notificationHeaders(),
  });

  const items = extractNotificationItems(data);
  return {
    items,
    count: data?.count ?? data?.total ?? items.length,
    take,
    skip,
  };
}

// ─── GET /api/dms-notifications/unseen ──────────────────────────────────────
// List unseen in-app notifications for the DMS module only

export async function fetchUnseenNotifications(
  params?: NotificationListParams,
): Promise<UnseenNotificationsResult> {
  const { data } = await dmsHttp.get(`${NOTIFICATION_BASE}/unseen`, {
    params: {
      take: params?.take ?? 1000,
      skip: params?.skip ?? 0,
      orderBy: params?.orderBy ?? "createdAt:DESC",
    },
    headers: notificationHeaders(),
  });
  return parseUnseenResponse(data);
}

// ─── GET /api/dms-notifications/unseen/count ────────────────────────────────
// Count unseen DMS notifications (badge)

export async function fetchUnseenCount(): Promise<number> {
  const { data } = await dmsHttp.get(`${NOTIFICATION_BASE}/unseen/count`, {
    headers: notificationHeaders(),
  });
  // Response may be { count: number } or just a number
  if (typeof data === "number") return data;
  return Number(data?.count ?? data?.total ?? 0);
}

// ─── POST /api/notifications/{id}/read ──────────────────────────────────────
// Mark a DMS notification as read

export async function markNotificationAsSeen(id: string): Promise<void> {
  const notificationId = String(id ?? "").trim();
  if (!notificationId) throw new Error("Invalid notification id");

  await dmsHttp.post(
    `${NOTIFICATION_BASE}/${encodeURIComponent(notificationId)}/read`,
    {},
    { headers: notificationHeaders() },
  );
}

/** @deprecated Use markNotificationAsSeen */
export const markNotificationAsRead = markNotificationAsSeen;

// ─── Helpers ─────────────────────────────────────────────────────────────────

export function isMarkableNotificationId(id: string): boolean {
  const value = String(id ?? "").trim();
  if (!value) return false;
  return !value.startsWith("notif-");
}

export function getNotificationApiErrorMessage(err: unknown): string | undefined {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as
      | { message?: string; error?: string }
      | string
      | undefined;
    if (typeof data === "string" && data.trim()) return data;
    if (data && typeof data === "object") return data.message || data.error;
    return err.message;
  }
  if (err instanceof Error) return err.message;
  return undefined;
}

export function getNotificationAppKey(raw: any): string {
  if (!raw || typeof raw !== "object") return "";
  const fromMetadata =
    typeof raw.metadata === "object" && raw.metadata !== null
      ? raw.metadata.appKey ?? raw.metadata.app_key
      : undefined;
  return String(raw.appKey ?? raw.app_key ?? fromMetadata ?? "")
    .trim()
    .toLowerCase();
}

export function isDmsNotification(raw: any): boolean {
  return getNotificationAppKey(raw) === DMS_NOTIFICATION_APP_KEY;
}

// ─── Internal normalization ──────────────────────────────────────────────────

type NormalizeOptions = {
  /** Items from GET /unseen are forced to isSeen=false */
  forceUnseen?: boolean;
};

function extractNotificationItems(
  payload: any,
  options?: NormalizeOptions,
): Notification[] {
  const raw = Array.isArray(payload?.items)
    ? payload.items
    : Array.isArray(payload?.data)
      ? payload.data
      : Array.isArray(payload)
        ? payload
        : [];

  return raw
    .filter(isDmsNotification)
    .map((item: any) => normalizeNotification(item, options))
    .filter((item: any): item is Notification => item !== null);
}

function parseUnseenResponse(payload: any): UnseenNotificationsResult {
  const items = extractNotificationItems(payload, { forceUnseen: true });
  return {
    items,
    count: payload?.count ?? payload?.total ?? items.length,
  };
}

function parseIsSeen(raw: any): boolean {
  const value = raw?.isSeen ?? raw?.is_seen ?? raw?.isRead;
  if (value === true || value === "true" || value === 1 || value === "1") return true;
  if (value === false || value === "false" || value === 0 || value === "0") return false;
  return Boolean(value);
}

export function normalizeNotification(
  raw: any,
  options?: NormalizeOptions,
): Notification | null {
  if (!raw || typeof raw !== "object") return null;

  // New endpoint doesn't have appKey filter - all responses are DMS notifications
  // But keep the check for compatibility
  const appKey = getNotificationAppKey(raw);
  if (appKey && appKey !== DMS_NOTIFICATION_APP_KEY) return null;

  // Extract title from subject (new format has bilingual subject)
  const title = pickTitle(raw, "");
  
  // Extract content text (new format has bilingual content)
  let message = "";
  if (typeof raw.content === "object" && raw.content !== null) {
    message = String(raw.content.en || raw.content.am || "").trim();
  } else if (typeof raw.content === "string") {
    message = String(raw.content).trim();
  }
  if (!message) {
    message = String(raw.message ?? raw.body ?? "").trim();
  }

  const createdAt = String(raw.createdAt ?? raw.timestamp ?? new Date().toISOString());
  const id = String(raw.id ?? raw.notificationId ?? "").trim();
  if (!id) return null;

  const isSeen = options?.forceUnseen ? false : parseIsSeen(raw);

  return {
    id,
    title,
    message: message || title,
    createdAt,
    isSeen,
    appKey: DMS_NOTIFICATION_APP_KEY,
    itemId: raw.itemId,
    itemType: raw.itemType,
    metadata: raw.metadata,
    subject: raw.subject,
    content: raw.content,
  };
}

function pickTitle(raw: any, message: string): string {
  if (raw.title) return String(raw.title);
  if (typeof raw.subject === "object" && raw.subject !== null)
    return String(raw.subject.en || raw.subject.am || "Notification");
  if (raw.subject) return String(raw.subject);
  if (message) return message.length > 80 ? `${message.slice(0, 80)}…` : message;
  return "Notification";
}
