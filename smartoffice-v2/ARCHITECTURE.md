# SeraDesk — Architecture

A **modular monolith** (Spring Boot 3 / Java 21 / Spring Modulith): one deployable, many
strictly-bounded contexts. Loose coupling is not a convention here — it is **machine-enforced**
by tests that fail the build (`ArchitectureTest` + `ModulithVerificationTest`).

## Why it can't silently break again

The legacy system broke because every service shared one entity library and one database, so any
change rippled everywhere. Here:

1. **Each context owns its own Postgres schema** (`people`, `record`, …). Cross-context SQL joins
   are forbidden — other contexts' ids are opaque strings.
2. **Cross-context calls go only through published APIs** — the interfaces in a context's *root
   package* (e.g. `com.seradesk.identity.OrgDirectoryApi`). Touching another context's internals
   fails `mvn test`.
3. **Cross-context notifications go through the transactional outbox** — events staged in
   `outbox.events` inside the same DB transaction as the state change, relayed to the
   `seradesk.events` RabbitMQ topic exchange by `OutboxRelay` (at-least-once, ordered per
   claim batch, retry-tracked).

## Layering inside every context

```
com.seradesk.<context>/
├── <PublishedApi>.java      ← the ONLY types other contexts may import
├── domain/                  ← pure business logic. No Spring, no JPA, no Jackson (enforced)
├── application/
│   ├── port/                ← interfaces the use cases depend on (DIP)
│   └── *Service.java        ← use cases (@Service, @Transactional)
└── adapter/
    ├── web/                 ← REST controllers + request/response DTO records
    └── persistence/         ← JPA entities, Spring Data repos, port implementations
```

Dependencies point inward: `adapter → application → domain`. The domain never sees a framework.

## Zero-migration dynamic fields (Open/Closed for data)

Aggregates carry only their **structural core** as columns (ids, relations, a display label,
lifecycle state). Everything descriptive lives in an `attributes` JSONB column, validated
against the tenant's schema registered via `POST /api/v2/schemas`
(`core.schema.SchemaRegistry`, persisted in `core.entity_schemas`). Adding or removing a
business field is a runtime API call — **never a Flyway migration, never a release**.
Attribute values stay queryable (e.g. the employee-email uniqueness check runs on
`attributes ->> 'email'` with an expression index).

Statuses and types are **open string codes**, not Java enums: columns are VARCHAR, the engine
gives meaning to the codes it needs (`OfficialLetter.STATUS_*`), and tenants can introduce new
letter types/statuses as data without recompiling.

## Naming (deliberately corporate-plain)

| Legacy term | Here | Why |
|---|---|---|
| Unit | `Department` | what a company actually calls it |
| `parentPositionId` | `reportsToPositionId` | it's the org-chart reporting line |
| EmployeePosition (dual-purpose) | `PositionAssignment` **and** `PositionDelegation` | an assignment and a delegation are different things; the legacy overloading confused everyone |
| Record | `OfficialLetter` | "record" collides with DB records and Java records |
| OutgoingInstance / `currentStepId` | `ApprovalFlow` / `currentApproverPositionId` | says what it is |
| numeric statuses (1, 10, 11, 20) | `DRAFT`, `SUBMITTED`, `APPROVED`, `DISPATCHED` | readable without a decoder ring |

## Key mechanics

- **Actor identity**: "who did this" is always a *position assignment* (or accepted delegation),
  never a bare user — carried in the `x-current-position-id` header, resolved via
  `OrgDirectoryApi.findActor`. Tenant context (`x-tenant-id`, `x-correlation-id`, …) is bound
  per-request by `TenantContextFilter` into `RequestContextHolder` and echoed into logs (MDC),
  outbox rows, and RabbitMQ headers.
- **Standard approval workflow**: a submitted letter climbs `reportsToPositionId` hop by hop;
  the org chart *is* the route. Guards: one active flow per letter (also DB-enforced by a
  partial unique index), and the actor must currently hold the position the flow waits on.
- **Reference numbers**: `PREFIX/0007/2018` — the counter is per (tenant, department, prefix,
  **Ethiopian year**) and issued by a single atomic `INSERT … ON CONFLICT … RETURNING`
  (the legacy read-then-increment off-by-one is fixed). The Ethiopian calendar conversion is
  JDN-based (`EthiopianDate`) — correct across new-year boundaries, unlike the legacy "-8" hack.
- **Department tree**: closure table (`identity.department_closure`) — subtree/ancestor queries are
  one indexed lookup at any depth.
- **Errors**: domain code throws `core.error.*` (`NotFoundException` → 404,
  `InvalidRequestException` → 400, `ConflictException` → 409, `ForbiddenException` → 403), each
  with a stable snake_case `code` the frontend keys translations on. Unexpected exceptions are
  logged with the correlation id and never leak internals.

## Authentication & sessions

Every business endpoint requires `Authorization: Bearer <token>`. Only three things are public:
`POST /api/v2/identity/auth/bootstrap` (one-time: creates the tenant's first admin employee +
account, refuses once any account exists), `POST /api/v2/identity/auth/login`, and docs/health.

- Sessions are **DB-backed and revocable** (`identity.sessions`, SHA-256 token hashes only); expiry
  is materialized lazily; logout and revoke are immediate.
- The `x-current-position-id` actor header is **verified against the session's employee** —
  a forged header fails authentication.
- Accepting a delegation **revokes every session of both parties** (privilege change ⇒ fresh
  login), and while a delegation is active the original holder is **locked out** of that
  position; the delegate acts by sending the delegation id as the actor header.
- Login is refused for disabled accounts, deactivated employees, and members of debarred
  organizations.

## Deliveries (the receiving side)

Dispatch fans a letter out to recipient positions (`recipientPositionIds` = ACTION channel,
`ccPositionIds` = CC). Each recipient position gets a `LetterDelivery` in its inbox
(`GET /api/v2/deliveries/my-inbox?channel=`); recipients mark seen, ACCEPT/REJECT (rejection
requires a remark), or **reassign to a direct report only** — correspondence flows down the
reporting line, forming a delivery tree.

## Roles & permissions

Permission keys are open dotted strings (`letters.dispatch`, `people.structure.manage`) — new
capabilities are data, never code. A `Role` holds a set of keys (`*` = everything, `letters.*`
= the prefix) and is assigned to a **POSITION** (inherited by holders and active delegates) or
an **EMPLOYEE**. The effective set is the union of both. Other contexts check through the
published `AccessControlApi` (`requirePermission` → 403 `permission_required`).
Bootstrap creates an `Administrator` role with `*` for the first account. Guarded so far:
structure management, employee management, account registration, role management, and letter
dispatch.

## Attachments, QR verification, notifications

- **Attachments**: bytes go client ↔ MinIO directly via presigned URLs
  (`core.storage.StorageProviderPort`); the platform stores metadata only. An attachment is
  `PENDING_UPLOAD` until confirmation, and confirmation is validated against the store — no
  phantom files.
- **Verification**: `GET /api/v2/letters/verify/{id}` is public (it's what the printed QR
  points at) and returns reference number/status/dispatch date plus a real scannable QR PNG
  (ZXing) — never letter content.
- **Notifications**: the Notification context consumes the platform event stream from RabbitMQ
  (`record.#`, `people.#` bound to `seradesk.events`), persists per-position notifications, and
  pushes them over STOMP to `/topic/tenant/{tenantId}`. Contexts stay decoupled — Record never
  calls Notification; it publishes facts.

## Escalation SLA worker

`EscalationService` scans active approval flows on a schedule
(`seradesk.escalation.scan-interval-ms`, default 5 min). Thresholds are **dynamic department
attributes** (`escalationHours`, `urgentEscalationHours`, `reviewEscalationHours`,
`urgentReviewEscalationHours`) — configurable per tenant with no migration; absent or 0
disables. Waiting time counts **business hours only** (09:00–17:00 Mon–Fri, Addis Ababa), the
clock resets on every approver action, and a breach moves the letter one step up the reporting
line with an `ESCALATE` audit action and an outbox event. Each flow is processed in its own
transaction so one bad record can't abort the sweep.

## Running it

```bash
docker compose up -d postgres redis rabbitmq   # postgres on host port 5434
mvn spring-boot:run                            # Flyway migrates on boot; swagger at /swagger-ui.html
mvn test                                       # domain tests + ArchUnit + Modulith boundary gates
```

## Adding a new bounded context — the recipe

1. Create `com.seradesk.<context>` with `domain/`, `application/port/`, `adapter/`.
2. Give it its own Postgres schema in a new Flyway migration. No FKs into other schemas.
3. If others need data from it, publish an interface + view records in the context root package.
4. Notify the outside world by staging events via `TransactionalOutboxPublisher`.
5. `mvn test` — the boundary gates tell you if you cheated.
