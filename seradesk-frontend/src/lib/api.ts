/**
 * SeraDesk API client. Every request carries the tenant header, the Bearer
 * session token, and the acting position (assignment or delegation id) —
 * the backend verifies the actor belongs to the session's employee.
 */

export const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:8086";

export interface SessionState {
  token: string;
  tenantId: string;
  employeeId: string;
  sessionId?: string;
  actorId?: string;
  actorLabel?: string;
}

const STORAGE_KEY = "seradesk.session";

export function loadSession(): SessionState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SessionState) : null;
  } catch {
    return null;
  }
}

export function saveSession(session: SessionState | null): void {
  try {
    if (session === null) window.localStorage.removeItem(STORAGE_KEY);
    else window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  } catch {
    // storage unavailable (private mode) — the app still works for this tab
  }
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  opts?: { public?: boolean; tenantId?: string },
): Promise<T> {
  const session = loadSession();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "x-tenant-id": opts?.tenantId ?? session?.tenantId ?? "main",
  };
  if (!opts?.public && session) {
    headers.Authorization = `Bearer ${session.token}`;
    if (session.actorId) headers["x-current-position-id"] = session.actorId;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (response.status === 401 && !opts?.public) {
    saveSession(null);
    if (typeof window !== "undefined") window.location.href = "/login";
    throw new ApiError(401, "session_expired", "Your session expired — sign in again");
  }
  if (response.status === 204) return undefined as T;

  const isJson = response.headers.get("content-type")?.includes("json");
  const payload = isJson ? await response.json() : null;
  if (!response.ok) {
    throw new ApiError(
      response.status,
      payload?.code ?? "request_failed",
      payload?.detail ?? `Request failed (${response.status})`,
    );
  }
  return payload as T;
}

export const api = {
  get: <T>(path: string, opts?: { public?: boolean; tenantId?: string }) =>
    request<T>("GET", path, undefined, opts),
  post: <T>(path: string, body?: unknown, opts?: { public?: boolean; tenantId?: string }) =>
    request<T>("POST", path, body, opts),
  put: <T>(path: string, body?: unknown) => request<T>("PUT", path, body),
  patch: <T>(path: string, body?: unknown) => request<T>("PATCH", path, body),
  del: <T>(path: string) => request<T>("DELETE", path),
};

/* ---- shared response shapes (mirror the backend DTO records) ---- */

export interface LetterResponse {
  id: string;
  departmentId: string;
  authorActorId: string;
  letterType: string;
  subject: string | null;
  body: string | null;
  referenceNumber: string | null;
  status: string;
  urgent: boolean;
  confidential: boolean;
  locked: boolean;
  attributes: Record<string, unknown>;
  createdAt: string;
  submittedAt: string | null;
  submittedAtEthiopian: string | null;
  approvedAt: string | null;
  approvedAtEthiopian: string | null;
  dispatchedAt: string | null;
  dispatchedAtEthiopian: string | null;
}

export interface FlowResponse {
  id: string;
  letterId: string;
  currentApproverPositionId: string;
  active: boolean;
  onReview: boolean;
  createdAt: string;
  completedAt: string | null;
}

export interface ActionResponse {
  id: string;
  actorId: string | null;
  positionId: string | null;
  action: string;
  remark: string | null;
  createdAt: string;
  createdAtEthiopian: string | null;
}

export interface DeliveryResponse {
  id: string;
  letterId: string;
  recipientPositionId: string;
  parentDeliveryId: string | null;
  channel: string;
  status: string;
  remark: string | null;
  createdAt: string;
  createdAtEthiopian: string | null;
  respondedAt: string | null;
}

export interface AttachmentResponse {
  id: string;
  letterId: string;
  fileName: string;
  contentType: string | null;
  sizeBytes: number;
  status: string;
  uploadUrl: string | null;
  downloadUrl: string | null;
}

export interface OrganizationResponse {
  id: string;
  name: string;
  status: string;
  attributes: Record<string, unknown>;
  createdAt: string;
}

export interface DepartmentResponse {
  id: string;
  organizationId: string;
  parentDepartmentId: string | null;
  name: string;
  attributes: Record<string, unknown>;
}

export interface PositionResponse {
  id: string;
  departmentId: string;
  reportsToPositionId: string | null;
  title: string;
  active: boolean;
  attributes: Record<string, unknown>;
}

export interface EmployeeResponse {
  id: string;
  displayName: string;
  active: boolean;
  attributes: Record<string, unknown>;
}

export interface AssignmentResponse {
  id: string;
  employeeId: string;
  positionId: string;
  departmentId: string;
  status: string;
  startDate: string;
}

export interface DelegationResponse {
  id: string;
  delegatorAssignmentId: string;
  delegateEmployeeId: string;
  positionId: string;
  departmentId: string;
  status: string;
  startDate: string;
  endDate: string;
  delegationLetterRecordId: string | null;
}

export interface RoleResponse {
  id: string;
  name: string;
  permissions: string[];
}

export interface ResourceResponse {
  id: string;
  name: string;
  resourceType: string;
  departmentId: string | null;
  active: boolean;
  attributes: Record<string, unknown>;
}

export interface BookingResponse {
  id: string;
  resourceId: string;
  bookedByActorId: string;
  startTime: string;
  endTime: string;
  status: string;
  purpose: string | null;
}

export interface ComplaintResponse {
  id: string;
  trackingCode: string;
  subject: string;
  description: string;
  departmentId: string | null;
  status: string;
  resolution: string | null;
  createdAt: string;
}

export interface TrackingResponse {
  trackingCode: string;
  status: string;
  resolution: string | null;
  createdAt: string;
}

export interface NotificationResponse {
  id: string;
  eventName: string;
  recipientPositionId: string | null;
  payload: string;
  read: boolean;
  createdAt: string;
}

export interface LoginResponse {
  token: string;
  sessionId: string;
  employeeId: string;
  expiresAt: string;
}

export interface SessionResponse {
  id: string;
  status: string;
  createdAt: string;
  expiresAt: string;
}

export interface RoleAssignmentResponse {
  id: string;
  roleId: string;
  subjectType: string;
  subjectId: string;
}

export interface MeResponse {
  actorId: string;
  employeeId: string;
  positionId: string;
  departmentId: string;
  delegated: boolean;
}

export interface VerificationResponse {
  letterId: string;
  referenceNumber: string | null;
  status: string;
  dispatchedAtEthiopian: string | null;
  authentic: boolean;
  qrPngDataUri: string;
}

export interface LetterCommentResponse {
  id: string;
  letterId: string;
  authorActorId: string;
  authorPositionId: string;
  comment: string;
  createdAt: string;
  createdAtEthiopian: string | null;
  updatedAt: string;
}

export interface ActivityEntry {
  id: string;
  eventName: string;
  aggregateType: string | null;
  aggregateId: string | null;
  userId: string | null;
  payload: string;
  createdAt: string;
}

export interface FieldDefinition {
  name: string;
  type: string;
  required: boolean;
  options: string[] | null;
  defaultValue: unknown;
}

export interface EntitySchemaResponse {
  tenantId: string;
  entityName: string;
  fields: FieldDefinition[];
}
