# Activity Audit - Frontend Integration Guide

## Overview

Activity Audit is a **business-level** activity trail: "Record #123 was forwarded to Finance by Abebe". It answers *what a person did*, not *what HTTP request arrived*.

It is separate from the two audit systems that already exist:

| System | Table | What it records | Use it for |
|---|---|---|---|
| **Activity Audit** (this doc) | `audit.activity_audits` | Business actions, one row per meaningful action | Activity feeds, compliance trails, analytics |
| Request audit | `audit.audit_logs` | Every non-GET HTTP request (URL, body, headers, timing) | Debugging, low-level forensics |
| Row diffs | `audit.audit_log_commands` | Per-table before/after column diffs | "Which column changed" |

**Do not build a feed on `audit_logs`.** It has no notion of a business action — `POST /api/records/:id/forward` is not "record forwarded".

### Which endpoints produce activity rows

Activity rows are **opt-in per route**, declared by the backend with an `@ActivityAudit()` decorator. A route with no decorator produces **nothing**. This is deliberate — the alternative (auto-emitting for all ~1500 endpoints) would just duplicate `audit_logs`.

If you need a feed for an action that produces no rows yet, ask backend to decorate that route. It is a one-line change.

---

## Service & Base URL

All endpoints are served by the **chronicle** service (it owns the audit listener and tables).

```
{CHRONICLE_BASE_URL}/api/activity-audits
```

- Global prefix is `api`.
- **No version segment.** API versioning is not enabled in this repo, so there is no `/v1/`. Some other controllers in the codebase declare `version: "1"` — that property is silently ignored. Do not add `/v1/` to these paths.
- Default port `3000` (`process.env.PORT`).

### Required headers

```
Authorization: Bearer {accessToken}
x-organization-tenant-key: {tenantKey}
x-tenant-id: {tenantId}
x-current-unit-id: {unitId}
x-current-position-id: {positionId}
```

The tenant/position headers are the standard set this platform sends on every authenticated call. `Authorization` is required on all three endpoints — none are public.

---

## The ActivityAudit object

Every endpoint returns objects of this shape.

```json
{
  "id": "9f1c2e30-....",
  "createdAt": "2026-08-03T09:14:22.481Z",
  "eventTimestamp": "2026-08-03T09:14:22.402Z",
  "eventType": "outgoing_instance.forwarded",
  "objectType": "OutgoingInstance",
  "objectId": "3b7d....",
  "outcome": "Success",
  "remark": null,
  "application": "record",
  "module": "records",
  "requestId": "c81a....",
  "userId": "5d2f....",
  "organizationId": "77aa....",
  "tenantId": "12cc....",
  "user": {
    "id": "5d2f....",
    "name": { "en": "Abebe Bekele", "am": "አበበ በቀለ" },
    "email": "abebe@example.com",
    "positionId": "aa11....",
    "employeePositionId": "bb22...."
  },
  "payload": { "toUnitId": "ff99...." },
  "metadata": null
}
```

### Field notes — read these before rendering

| Field | Notes |
|---|---|
| `eventType` | Stable dotted string, e.g. `outgoing_instance.forwarded`, `user.approved`. **Use this to pick an icon/label**, not the URL. Full list in [Known event types](#known-event-types) below. A handful of CRUD create/update/delete/softDelete/restore routes don't set one explicitly — those derive `{objecttype}.{handlername}` lowercased instead, e.g. `unit.create`, `unit.softdelete`. |
| `objectType` / `objectId` | The business object acted on. `objectId` **can be `null`** — most commonly on a failed create, where no id exists yet. Guard your links. |
| `outcome` | `"Success"` or `"Failure"`. **Not** the same vocabulary as `audit_logs.status` (`Draft`/`Commit`/`Rollback`). |
| `remark` | Error message, populated only when `outcome` is `"Failure"`. `null` otherwise. |
| `user.name` | A **locale object** `{ en, am }`, not a string. Rendering it directly prints `[object Object]`. |
| `payload` | Route-specific, opt-in. Often `null`. If a payload exceeded 64 KB it is replaced with `{ "_truncated": true, "size": 1234567 }` — handle that shape. |
| `requestId` | Correlates to `audit_logs.id`, best-effort. **May point at a row that no longer exists** — the request-audit row is deleted when a request fails, while the activity row survives on purpose. Never assume the join resolves. |
| `organizationId` / `tenantId` | Can be `null` for actions taken outside a tenant context. |
| `metadata` | Reserved. Currently always `null`. |

### Response envelope

All three endpoints return the same envelope:

```json
{
  "count": 137,
  "items": [ /* ActivityAudit[] */ ]
}
```

`count` is the **total matching rows**, not the length of `items` — use it for pagination totals.

---

## Pagination

Every endpoint accepts:

| Param | Type | Default | Notes |
|---|---|---|---|
| `skip` | number | `0` | Offset |
| `take` | number | `25` | **Hard-capped at 100** server-side. Asking for 500 returns 100. |

Results are always ordered `createdAt DESC` (newest first). Ordering is not configurable.

---

## Endpoints

### 1. Object timeline — the end-user feed

**"What happened to this record / unit / document?"**

```
GET /api/activity-audits/object/:objectType/:objectId
```

`:objectType` is case-sensitive and must match what the backend recorded (e.g. `Record`, `Unit`).

**Returns successes only.** Failed attempts are filtered out — a user-facing timeline should not show someone's failed edit.

Auth: any authenticated user.

#### Example

```
GET /api/activity-audits/object/Record/3b7d1f22-...?skip=0&take=20
```

```json
{
  "count": 12,
  "items": [
    {
      "id": "9f1c....",
      "eventType": "record.escalated",
      "objectType": "Record",
      "objectId": "3b7d1f22-...",
      "outcome": "Success",
      "createdAt": "2026-08-03T09:14:22.481Z",
      "user": { "id": "5d2f....", "name": { "en": "Abebe Bekele", "am": "አበበ በቀለ" } },
      "payload": { "toUnitId": "ff99...." }
    }
  ]
}
```

> **Access note:** this endpoint does not verify you are allowed to see the underlying object — it assumes you reached it holding an id you already had. Do not expose an objectId picker that lets users enumerate arbitrary ids.

---

### 2. My activity

**"What have I done recently?"**

```
GET /api/activity-audits/mine
```

Scoped to the caller's `userId` from the token. No parameters beyond pagination.

**Includes failures** (`outcome: "Failure"`) — useful for "your action didn't go through" surfaces. Filter client-side if your view only wants successes.

Auth: any authenticated user.

#### Example

```
GET /api/activity-audits/mine?take=10
```

---

### 3. Org-wide compliance trail

**"Who did what across the organization?"**

```
GET /api/activity-audits
```

**Requires permission `can:view:activity_audit`.** Returns `403` without it. Gate the admin UI on this permission rather than relying on the request failing.

Includes both successes and failures.

#### Filters

All optional, all AND-combined:

| Param | Type | Notes |
|---|---|---|
| `eventType` | string | Exact match, e.g. `outgoing_instance.forwarded` |
| `objectType` | string | Exact match, e.g. `Record` |
| `userId` | uuid | Exact match |
| `outcome` | `Success` \| `Failure` | |
| `application` | string | Emitting service: `iam`, `record`, `dms` |
| `from` | ISO date string | **Must be sent together with `to`** |
| `to` | ISO date string | **Must be sent together with `from`** |

> **`from`/`to` are all-or-nothing.** Sending only one is silently ignored and you get the unfiltered range. Always send both or neither.

All filters are **exact match** — there is no partial/substring search and no `IN` list. One value per field.

#### Example

```
GET /api/activity-audits?objectType=Record&outcome=Failure&from=2026-08-01T00:00:00Z&to=2026-08-31T23:59:59Z&take=50
```

---

## Which apps emit today

Activity rows are only produced by services that have the audit client wired in:

**Emitting:** `iam`, `record`, `dms`
**Not emitting:** `chronicle`, `booking`, `performance`, `bot`

If you expect a feed for a booking or performance action, it will be empty. That is a backend rollout item, not a bug in your integration.

---

## Delivery guarantees — set expectations in the UI

Events travel over RabbitMQ **best-effort, fire-and-forget**. If the broker is briefly unavailable, events are dropped, not retried.

Practical consequences:

- Treat the feed as **eventually consistent**. A row may appear a moment after the action completes — do not block a success toast on the feed containing the new entry.
- Do **not** use this as the source of truth for "did my write succeed". Use the action's own HTTP response.
- Rare gaps are possible. Do not build logic that assumes the sequence is complete (e.g. inferring current state by replaying events).

---

## Common mistakes

1. Adding `/v1/` to the path — versioning is off, you get a 404.
2. Rendering `user.name` as a string — it is `{ en, am }`.
3. Assuming `objectId` is present — it is `null` on failed creates.
4. Sending `from` without `to` — filter is silently dropped.
5. Requesting `take=500` — capped to 100, and your "load more" math breaks if you assume otherwise.
6. Joining on `requestId` and expecting a row — the partner row is deleted for failed requests.
7. Expecting a feed for an endpoint nobody decorated — ask backend to add `@ActivityAudit()` to that route.

---

## Known event types

All `eventType` values currently emitted, grouped by `objectType` (166 events across 25 object types as of this writing). Generated from source — if a value you need isn't here, it doesn't exist yet; ask backend to add `@ActivityAudit()` to that route.

Emitted by `iam`, `record`, or `dms` per the module — see [Which apps emit today](#which-apps-emit-today).

<details>
<summary><strong>AccountConfiguration</strong> (4)</summary>

- `account_configuration.created`
- `account_configuration.my_config_set`
- `account_configuration.my_config_updated`
- `account_configuration.updated`

</details>

<details>
<summary><strong>Document</strong> (7)</summary>

- `document.archived`
- `document.bulk_archived`
- `document.bulk_created`
- `document.created`
- `document.replaced`
- `document.restored`
- `document.upload_status_updated`

</details>

<details>
<summary><strong>DocumentCollaborator</strong> (9)</summary>

- `document_collaborator.bulk_created`
- `document_collaborator.created`
- `document_collaborator.department_share_removed`
- `document_collaborator.position_share_removed`
- `document_collaborator.share_updated`
- `document_collaborator.shared_with_departments`
- `document_collaborator.shared_with_positions`
- `document_collaborator.shared_with_unit`
- `document_collaborator.unit_share_removed`

</details>

<details>
<summary><strong>DocumentVersion</strong> (5)</summary>

- `document_version.activated`
- `document_version.archived`
- `document_version.copied`
- `document_version.moved`
- `document_version.renamed`

</details>

<details>
<summary><strong>EmployeePosition</strong> (11)</summary>

- `employee_position.delegated`
- `employee_position.delegated_from_record`
- `employee_position.delegation_accepted`
- `employee_position.delegation_date_updated_from_record`
- `employee_position.delegation_ended`
- `employee_position.delegation_extended`
- `employee_position.employee_assigned`
- `employee_position.employee_removed`
- `employee_position.invited`
- `employee_position.pending_reverted`
- `employee_position.user_assigned`

</details>

<details>
<summary><strong>FavoriteDocument</strong> (2)</summary>

- `favorite_document.bulk_removed`
- `favorite_document.created`

</details>

<details>
<summary><strong>Folder</strong> (7)</summary>

- `folder.archived`
- `folder.bulk_archived`
- `folder.copied`
- `folder.created`
- `folder.moved`
- `folder.renamed`
- `folder.restored`

</details>

<details>
<summary><strong>IncomingInstance</strong> (3)</summary>

- `incoming_instance.cc_assigned`
- `incoming_instance.reassigned`
- `incoming_instance.responded`

</details>

<details>
<summary><strong>Migration</strong> (10)</summary>

- `migration.file_info_migrated`
- `migration.iam_organization_files_migrated`
- `migration.iam_organization_migrated`
- `migration.incoming_instances_migrated`
- `migration.org_records_migrated`
- `migration.record_organization_files_migrated`
- `migration.record_organization_migrated`
- `migration.records_migrated`
- `migration.sharepoint_org_structure_migrated`
- `migration.users_migrated_from_ad`

</details>

<details>
<summary><strong>Notification</strong> (1)</summary>

- `notification.marked_read`

</details>

<details>
<summary><strong>Organization</strong> (5)</summary>

- `organization.activated`
- `organization.admin_created`
- `organization.branch_created`
- `organization.created`
- `organization.debarred`

</details>

<details>
<summary><strong>OrganizationConfiguration</strong> (2)</summary>

- `organization_configuration.created`
- `organization_configuration.updated`

</details>

<details>
<summary><strong>OutgoingInstance</strong> (10)</summary>

- `outgoing_instance.direct_dispatched`
- `outgoing_instance.dispatched`
- `outgoing_instance.external_record_sent_to_ro`
- `outgoing_instance.financial_record_confirmed`
- `outgoing_instance.forwarded`
- `outgoing_instance.internal_memo_dispatched`
- `outgoing_instance.internal_record_sent_to_ro`
- `outgoing_instance.review_started`
- `outgoing_instance.sent_back_to_initiator`
- `outgoing_instance.sent_to_ro`

</details>

<details>
<summary><strong>Permission</strong> (1)</summary>

- `permission.creation_attempted`

</details>

<details>
<summary><strong>Position</strong> (1)</summary>

- `position.parent_changed`

</details>

<details>
<summary><strong>PositionType</strong> (4)</summary>

- `position_type.deleted`
- `position_type.migrated_by_position`
- `position_type.migrated_from`
- `position_type.updated`

</details>

<details>
<summary><strong>Record</strong> (37)</summary>

- `record.assignment_started`
- `record.budget_filled`
- `record.created_and_direct_dispatched`
- `record.created_and_sent_to_ro`
- `record.created_and_sent_to_ro_external`
- `record.created_and_sent_to_ro_internal`
- `record.created_and_submitted`
- `record.delegation_created`
- `record.delegation_date_range_updated`
- `record.delegation_letter_removed`
- `record.direct_submitted`
- `record.dms_handoff_retried`
- `record.escalated`
- `record.internal_memo_created_and_dispatched`
- `record.internal_memo_updated_and_dispatched`
- `record.layout_overrides_updated`
- `record.locked`
- `record.marked_urgent`
- `record.non_smart_and_assignment_updated`
- `record.non_smart_updated`
- `record.non_smart_uploaded`
- `record.non_smart_uploaded_and_assigned`
- `record.pdf_bulk_regenerated`
- `record.request_submitted`
- `record.secured`
- `record.seen_marked`
- `record.self_non_smart_updated`
- `record.self_non_smart_uploaded`
- `record.submitted`
- `record.submitted_and_sent_to_ro`
- `record.summary_produced`
- `record.updated_and_direct_dispatched`
- `record.updated_and_sent_to_ro`
- `record.updated_and_sent_to_ro_external`
- `record.updated_and_sent_to_ro_internal`
- `record.updated_and_submitted`
- `record.upload_approved`

</details>

<details>
<summary><strong>RecordCollaborator</strong> (3)</summary>

- `record_collaborator.force_dispatched`
- `record_collaborator.force_sent_to_ro`
- `record_collaborator.signed`

</details>

<details>
<summary><strong>RecordTemplate</strong> (4)</summary>

- `record_template.adopted_to_unit`
- `record_template.global_created`
- `record_template.global_created_by_delegation`
- `record_template.global_updated`

</details>

<details>
<summary><strong>Session</strong> (8)</summary>

- `session.bulk_revoked`
- `session.logged_in`
- `session.logged_in_with_mfa`
- `session.logged_out`
- `session.revoked`
- `session.signed_in_with_etrade`
- `session.signed_in_with_fayda`
- `session.token_refreshed`

</details>

<details>
<summary><strong>SiteSetting</strong> (1)</summary>

- `site_setting.bulk_created`

</details>

<details>
<summary><strong>Unit</strong> (3)</summary>

- `unit.admin_created`
- `unit.reference_number_prefix_added`
- `unit.related_to_unit`

</details>

<details>
<summary><strong>UnitConfiguration</strong> (4)</summary>

- `unit_configuration.external_reference_prefix_added`
- `unit_configuration.internal_memo_prefix_added`
- `unit_configuration.reference_number_created`
- `unit_configuration.reference_number_deleted`

</details>

<details>
<summary><strong>User</strong> (21)</summary>

- `user.activated`
- `user.application_submitted`
- `user.approved`
- `user.deactivated`
- `user.deletion_attempted`
- `user.dms_onboarding_completed`
- `user.etrade_otp_verified`
- `user.etrade_password_set`
- `user.fayda_password_set`
- `user.password_changed`
- `user.password_reset_requested`
- `user.password_set`
- `user.phone_verified`
- `user.profile_updated`
- `user.registered_with_etrade`
- `user.registered_with_fayda`
- `user.signed_up`
- `user.signed_up_with_etrade`
- `user.signed_up_with_fayda`
- `user.signed_up_with_password`
- `user.verification_code_regenerated`

</details>

<details>
<summary><strong>WorkflowDefinition</strong> (3)</summary>

- `workflow_definition.created`
- `workflow_definition.default_seeded`
- `workflow_definition.updated`

</details>

---

## Swagger

Chronicle exposes Swagger at `{CHRONICLE_BASE_URL}/docs` (non-production only), tagged **Activity Audit**.
