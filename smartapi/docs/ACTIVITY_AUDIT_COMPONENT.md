# Activity Audit — Reusable Feed Component

Companion to [`ACTIVITY_AUDIT_API.md`](./ACTIVITY_AUDIT_API.md) (the raw API contract). This doc is about building **one component** that serves all three activity views.

Examples are React + TypeScript. The types, the API client and the event catalog are framework-agnostic — only the last two files are React-specific.

---

## The design in one line

Three endpoints, one response envelope, one row shape → **one component with a `source` prop**, not three components.

```tsx
<ActivityFeed source={{ kind: "object", objectType: "Record", objectId: id }} />
<ActivityFeed source={{ kind: "mine" }} />
<ActivityFeed source={{ kind: "admin", filters: { outcome: "Failure" } }} />
```

Everything that differs between the three lives in one `switch` inside the API client. The rendering path is shared.

---

## 1. Types

`activity-audit/types.ts`

```ts
/** Localized text. The backend returns this for user.name — never a plain string. */
export type LocaleText = { en?: string; am?: string };

export type ActivityOutcome = "Success" | "Failure";

export type ActivityUser = {
  id?: string;
  name?: LocaleText;
  email?: string;
  positionId?: string;
  employeePositionId?: string;
};

/** payload is route-specific. Oversized payloads are replaced with this shape. */
export type TruncatedPayload = { _truncated: true; size: number };

export type ActivityAudit = {
  id: string;
  createdAt: string;
  eventTimestamp: string;
  eventType: string;
  objectType: string;
  /** null on failed creates — the object never got an id. */
  objectId: string | null;
  outcome: ActivityOutcome;
  /** Error message, only when outcome === "Failure". */
  remark: string | null;
  application: string;
  module: string;
  /** Best-effort link to audit_logs.id. May reference a deleted row. */
  requestId: string | null;
  userId: string | null;
  organizationId: string | null;
  tenantId: string | null;
  user: ActivityUser | null;
  payload: Record<string, unknown> | TruncatedPayload | null;
  metadata: Record<string, unknown> | null;
};

export type ActivityPage = { count: number; items: ActivityAudit[] };

export type AdminFilters = {
  eventType?: string;
  objectType?: string;
  userId?: string;
  outcome?: ActivityOutcome;
  application?: string;
  /** from and to are all-or-nothing — see the client. */
  from?: string;
  to?: string;
};

export type ActivitySource =
  | { kind: "object"; objectType: string; objectId: string }
  | { kind: "mine" }
  | { kind: "admin"; filters?: AdminFilters };

export const isTruncated = (p: ActivityAudit["payload"]): p is TruncatedPayload =>
  !!p && (p as TruncatedPayload)._truncated === true;
```

---

## 2. API client

`activity-audit/api.ts`

```ts
import type { ActivityPage, ActivitySource } from "./types";

/** Server caps take at 100. Asking for more silently returns 100. */
export const MAX_TAKE = 100;
export const DEFAULT_TAKE = 25;

function buildUrl(source: ActivitySource, skip: number, take: number): string {
  const qs = new URLSearchParams({
    skip: String(skip),
    take: String(Math.min(take, MAX_TAKE)),
  });

  switch (source.kind) {
    case "object":
      return `/api/activity-audits/object/${encodeURIComponent(
        source.objectType,
      )}/${encodeURIComponent(source.objectId)}?${qs}`;

    case "mine":
      return `/api/activity-audits/mine?${qs}`;

    case "admin": {
      const f = source.filters ?? {};
      // from/to are all-or-nothing server-side: sending one alone is silently
      // ignored and you get the unfiltered range. Only send them as a pair.
      const hasRange = Boolean(f.from && f.to);
      for (const [k, v] of Object.entries(f)) {
        if (!v) continue;
        if ((k === "from" || k === "to") && !hasRange) continue;
        qs.set(k, String(v));
      }
      return `/api/activity-audits?${qs}`;
    }
  }
}

export async function fetchActivity(
  source: ActivitySource,
  skip = 0,
  take = DEFAULT_TAKE,
  init?: RequestInit,
): Promise<ActivityPage> {
  // Reuse your existing authed fetch wrapper — it must attach the bearer token
  // and the x-organization-tenant-key / x-tenant-id / x-current-unit-id /
  // x-current-position-id headers. None of these endpoints are public.
  const res = await authedFetch(buildUrl(source, skip, take), init);

  if (res.status === 403) {
    // Only reachable on kind: "admin" — missing can:view:activity_audit.
    throw new ActivityForbiddenError();
  }
  if (!res.ok) throw new Error(`Activity fetch failed: ${res.status}`);

  return res.json();
}

export class ActivityForbiddenError extends Error {
  constructor() {
    super("missing can:view:activity_audit");
  }
}
```

> **Base URL:** these paths are on the **chronicle** service. If your gateway does not already route `/api/activity-audits` there, prefix with `CHRONICLE_BASE_URL`.
>
> **No `/v1/`.** API versioning is off in this backend. Other controllers declare `version: "1"` but it is silently ignored. Adding `/v1/` gives a 404.

---

## 3. Event catalog — the part that makes it reusable

`eventType` is a dotted `entity.action` string, snake_case — e.g. `outgoing_instance.forwarded`, `user.approved`. **166 of these already exist** — see [ACTIVITY_AUDIT_API.md § Known event types](./ACTIVITY_AUDIT_API.md#known-event-types) for the full, generated-from-source list grouped by entity. A handful of CRUD base verbs (create/update/delete/softDelete/restore on routes nobody gave a custom action) don't set one explicitly and fall back to `{objecttype}.{handlername}` lowercased instead — so `unit.create`, `unit.softdelete` also appear, without underscores.

Do not hand-write a `label`/`icon` entry for all 166. Most are rare admin/migration events (`migration.sharepoint_org_structure_migrated`, `employee_position.delegation_date_updated_from_record`) nobody will ever see in a UI. Register only the ones your screen actually surfaces; everything else — including events that don't exist yet, since new decorated routes ship without frontend changes — must degrade through the fallback below, never a lookup that returns `undefined`.

`activity-audit/eventCatalog.ts`

```ts
export type EventPresentation = { label: string; icon: string; tone?: "neutral" | "positive" | "danger" };

/** Register only the events your screen actually renders. Everything else falls back. */
const CATALOG: Record<string, EventPresentation> = {
  "outgoing_instance.forwarded": { label: "forwarded this record", icon: "arrow-right" },
  "record.escalated":            { label: "escalated this record", icon: "alert-triangle", tone: "danger" },
  "record.create":               { label: "created this record",   icon: "plus", tone: "positive" },
  "unit.create":                 { label: "created this unit",     icon: "plus", tone: "positive" },
  "unit.update":                 { label: "updated this unit",     icon: "pencil" },
  "unit.softdelete":             { label: "archived this unit",    icon: "archive" },
};

/**
 * Never returns undefined. An unregistered "record.dms_handoff_retried"
 * becomes "dms handoff retried" rather than a blank row or a crash.
 */
export function presentEvent(eventType: string): EventPresentation {
  const known = CATALOG[eventType];
  if (known) return known;

  const action = eventType.includes(".") ? eventType.slice(eventType.indexOf(".") + 1) : eventType;
  const label = action
    .replace(/[._-]+/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .toLowerCase()
    .trim();

  return { label: label || eventType, icon: "activity" };
}
```

Adding a designed event later = one line in `CATALOG`. No component change.

---

## 4. Locale helper

`user.name` is `{ en, am }`. Rendering it directly prints `[object Object]` — the single most common integration bug here.

```ts
import type { LocaleText } from "./types";

export function localeText(v: LocaleText | undefined, lang: "en" | "am" = "en"): string {
  if (!v) return "";
  return v[lang] ?? v.en ?? v.am ?? "";
}

export function actorName(a: ActivityAudit, lang: "en" | "am" = "en"): string {
  return localeText(a.user?.name, lang) || a.user?.email || "Unknown user";
}
```

---

## 5. Pagination hook

`activity-audit/useActivityFeed.ts`

```ts
import { useCallback, useEffect, useRef, useState } from "react";
import { DEFAULT_TAKE, fetchActivity } from "./api";
import type { ActivityAudit, ActivitySource } from "./types";

export function useActivityFeed(source: ActivitySource, take = DEFAULT_TAKE) {
  const [items, setItems] = useState<ActivityAudit[]>([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const key = JSON.stringify(source);
  const abortRef = useRef<AbortController>();

  const load = useCallback(
    async (skip: number, append: boolean) => {
      abortRef.current?.abort();
      const ac = new AbortController();
      abortRef.current = ac;

      setLoading(true);
      try {
        const page = await fetchActivity(source, skip, take, { signal: ac.signal });
        if (ac.signal.aborted) return;
        setCount(page.count);
        setItems((prev) => (append ? [...prev, ...page.items] : page.items));
        setError(null);
      } catch (e) {
        if (!ac.signal.aborted) setError(e as Error);
      } finally {
        if (!ac.signal.aborted) setLoading(false);
      }
    },
    // key, not source — a new object literal every render would loop forever.
    [key, take],
  );

  useEffect(() => {
    setItems([]);
    load(0, false);
    return () => abortRef.current?.abort();
  }, [key, load]);

  return {
    items,
    count,
    loading,
    error,
    hasMore: items.length < count,
    loadMore: () => load(items.length, true),
    refresh: () => load(0, false),
  };
}
```

Two things worth keeping: the `key` string (a `source` object literal in the dep array re-fires forever) and the abort on source change (switching records fast otherwise races stale responses into the list).

---

## 6. The component

`activity-audit/ActivityFeed.tsx`

```tsx
import { ActivityForbiddenError } from "./api";
import { presentEvent } from "./eventCatalog";
import { actorName } from "./locale";
import { useActivityFeed } from "./useActivityFeed";
import type { ActivityAudit, ActivitySource } from "./types";

type Props = {
  source: ActivitySource;
  lang?: "en" | "am";
  emptyLabel?: string;
  /** Render a link to the object. Omit on an object timeline. */
  onNavigate?: (a: ActivityAudit) => void;
};

export function ActivityFeed({ source, lang = "en", emptyLabel, onNavigate }: Props) {
  const { items, loading, error, hasMore, loadMore } = useActivityFeed(source);

  if (error instanceof ActivityForbiddenError) return null; // gate the whole panel
  if (error) return <ErrorState onRetry={() => location.reload()} />;
  if (!loading && items.length === 0) {
    return <EmptyState label={emptyLabel ?? "No activity yet"} />;
  }

  return (
    <div className="activity-feed">
      <ul>
        {items.map((a) => (
          <ActivityRow key={a.id} activity={a} lang={lang} onNavigate={onNavigate} />
        ))}
      </ul>

      {hasMore && (
        <button onClick={loadMore} disabled={loading}>
          {loading ? "Loading…" : "Load more"}
        </button>
      )}
    </div>
  );
}

function ActivityRow({
  activity,
  lang,
  onNavigate,
}: {
  activity: ActivityAudit;
  lang: "en" | "am";
  onNavigate?: (a: ActivityAudit) => void;
}) {
  const { label, icon, tone } = presentEvent(activity.eventType);
  const failed = activity.outcome === "Failure";
  // objectId is null on failed creates — do not render a dead link.
  const canNavigate = Boolean(onNavigate && activity.objectId);

  return (
    <li className={`activity-row${failed ? " is-failed" : ""}`} data-tone={tone}>
      <Icon name={failed ? "alert" : icon} />

      <div>
        <span className="actor">{actorName(activity, lang)}</span>{" "}
        <span className="action">{label}</span>
        {canNavigate && (
          <button className="link" onClick={() => onNavigate!(activity)}>
            {activity.objectType}
          </button>
        )}

        {failed && activity.remark && <p className="remark">{activity.remark}</p>}

        <time dateTime={activity.createdAt} title={new Date(activity.createdAt).toLocaleString()}>
          {relativeTime(activity.createdAt)}
        </time>
      </div>
    </li>
  );
}
```

---

## 7. Behaviour differences to encode, not discover

The three sources are **not** interchangeable at the UX level:

| | `object` | `mine` | `admin` |
|---|---|---|---|
| Failures included | **No** — successes only | **Yes** | **Yes** |
| Auth | any authenticated user | any authenticated user | needs `can:view:activity_audit` |
| Typical empty cause | route not decorated yet | user did nothing | filters too narrow |

Consequences for the component:

- The failure-styling branch is **dead code on `object`**. Keep it (the same row renders `mine`/`admin`) but do not design an object timeline around failure states.
- Gate the admin panel on the permission you already hold client-side. Do not render it and let the 403 be your check — that ships a panel that flashes then vanishes.
- **Empty is the normal state for undecorated routes.** Activity rows are opt-in per backend route. An empty feed usually means "backend hasn't added `@ActivityAudit()` to that route", not a bug. Write the empty copy accordingly, and do not add a retry loop.

---

## 8. Freshness

Delivery is **best-effort over RabbitMQ, fire-and-forget**. Events are not retried if the broker blips.

- Do **not** block a success toast on the feed showing the new row. Use the action's own HTTP response.
- Refetch the feed *after* the action's response resolves; expect the row a moment later, and tolerate it being absent on the first refetch.
- Do not derive current state by replaying events — rare gaps are possible by design.

Practical pattern:

```ts
await forwardRecord(id);        // source of truth
toast.success("Record forwarded");
setTimeout(() => feed.refresh(), 500);  // best-effort catch-up
```

---

## 9. Checklist

- [ ] No `/v1/` in any path
- [ ] `user.name` rendered through `localeText`, never directly
- [ ] `objectId === null` guarded before linking
- [ ] `take` never exceeds 100 (or "load more" math drifts)
- [ ] `from`/`to` sent as a pair or not at all
- [ ] `isTruncated(payload)` checked before reading payload fields
- [ ] Admin view gated on `can:view:activity_audit` client-side
- [ ] `presentEvent` fallback verified with a made-up event type
- [ ] Empty state does not imply an error
