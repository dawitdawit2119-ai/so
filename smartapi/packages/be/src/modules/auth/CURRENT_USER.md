# `CurrentUser` — headers, token, session & the parsed payload

How `@CurrentUser()` works end-to-end across every smartapi service, and what the difference is between `user.id`, `user.employee.id`, `user.employee.position.id`, and `user.employee.position.employeePositionId`.

All of the auth flow lives in the shared package `packages/be/src/modules/auth/` and is wired globally in `shared-auth.module.ts`. Because every app (`record`, `iam`, `dms`, `booking`, …) imports that module, the behaviour described here is identical in all of them.

---

## TL;DR — there are three different shapes

The most important thing to understand: **the JWT does not contain the user.** It contains only a *session id*. The full user snapshot lives in the database, and a per-request, header-aware version is what your controller actually receives.

| Stage | Type | Where it lives | Contents |
|---|---|---|---|
| **JWT payload** | `{ id: string }` (+ `iat`/`exp`) | signed in `utils/token.ts`, built in `auth.service.ts` | only `id` — and that `id` is the **session id**, not a user id |
| **`session.userInfo`** | `TCurrentTokenUser` | DB `jsonb` column on the `iam.sessions` table | full user snapshot; `employee[]` array, each with a `positions[]` array |
| **`request.user`** | `TCurrentUser` | built per-request by `JwtGuard.parseToken` | adds `sessionId`; collapses to a **single** `employee` + **single** `position` chosen from the tenant headers, plus `delegatedPositions[]` |

```
Bearer token ──verify──▶ { id: sessionId }
                              │
                              ▼  load row from iam.sessions
                       session.userInfo  (TCurrentTokenUser, jsonb)
                              │
                              ▼  parseToken(req, userInfo, sessionId) + tenant headers
                          request.user   (TCurrentUser)  ◀── @CurrentUser()
```

---

## 1. Request headers

Constants: `packages/be/src/utils/constants/tenant.constant.ts`

```ts
export const ORGANIZATION_TENANT_KEY_LABEL = "x-organization-tenant-key";
export const DELEGATOR_POSITION_ID        = "x-delegated-position-id";
export const CURRENT_PROJECT_ID           = "x-current-project-id";
export const CURRENT_POSITION_ID          = "x-current-position-id";
export const CURRENT_UNIT_ID         = "x-current-unit-id";
export const TENANT_ID                    = "x-tenant-id";
export const API_KEY                      = "x-api-key";
```

| Header | Constant | Role in the `CurrentUser` flow |
|---|---|---|
| `x-current-position-id` | `CURRENT_POSITION_ID` | **Selects which position** the user is acting as (matched against `position.id`). |
| `x-delegated-position-id` | `DELEGATOR_POSITION_ID` | Selects a delegated position (matched against `employeePositionId`). |
| `x-current-project-id` | `CURRENT_PROJECT_ID` | Narrows position selection to a project. |
| `x-current-unit-id` | `CURRENT_UNIT_ID` | Read in the guard into `request.currentUnitId`. |
| `x-organization-tenant-key` | `ORGANIZATION_TENANT_KEY_LABEL` | Tenant routing (not part of position selection). |
| `x-tenant-id` | `TENANT_ID` | Tenant routing. |
| `x-api-key` | `API_KEY` | API-key auth path. |

> The three that actually drive **which position** ends up on `request.user` are `x-current-position-id`, `x-delegated-position-id`, and `x-current-project-id`. See the priority ladder in §6.

A user with one employee and one position needs none of these — the guard falls back to the first employee + first position.

---

## 2. The token payload

File: `packages/be/src/utils/token.ts`

```ts
export const verifyToken = (token: string): JwtPayload & { id: string } => {
	try {
		const payload = verify(token, process.env.JWT_ACCESS_TOKEN_SECRET as string);
		return payload as JwtPayload & { id: string };
	} catch (error: any) {
		throw new UnauthorizedException(error.message, "jwt error");
	}
};

export const generateToken = (payload: { id: string }): string =>
	sign({ ...payload }, process.env.JWT_ACCESS_TOKEN_SECRET as string, {
		expiresIn: process.env.JWT_ACCESS_TOKEN_EXPIRES as SignOptions["expiresIn"],
	});

export const generateRefreshToken = (payload: { id: string }): string =>
	sign({ ...payload }, process.env.JWT_REFRESH_TOKEN_SECRET as string, {
		expiresIn: process.env.JWT_REFRESH_TOKEN_EXPIRES as SignOptions["expiresIn"],
	});
```

- **Payload shape:** `{ id: string }` plus the standard `iat` / `exp` claims added by `jsonwebtoken`.
- **`id` = the session id**, not the user id. This is the single most common point of confusion.
- **Secret:** `JWT_ACCESS_TOKEN_SECRET` (refresh token uses `JWT_REFRESH_TOKEN_SECRET`).
- **Expiry:** `JWT_ACCESS_TOKEN_EXPIRES` / `JWT_REFRESH_TOKEN_EXPIRES`.

> ⚠️ **Caveat.** `shared-auth.module.ts` registers a `JwtModule`/Passport `JwtStrategy` that reads `JWT_SECRET` (with a hardcoded fallback). That path is **not** used for normal request auth — the global `JwtGuard` calls `verifyToken()` directly, which uses `JWT_ACCESS_TOKEN_SECRET`. Set `JWT_ACCESS_TOKEN_SECRET`; `JWT_SECRET` is effectively legacy.

---

## 3. Where the session is stored

File: `packages/be/src/entities/iam/user/session.entity.ts` — table `iam.sessions`.

```ts
@Entity({ name: "sessions", schema: "iam", /* … */ })
@Unique(["userId", "device"])
export class Session extends Audit {
	@PrimaryColumn("uuid")
	id: string;                       // ← the JWT's `id` points here

	@Column({ type: "text" })
	email: string;

	@Column({ type: "text" })
	device: string;

	@Column({ type: "jsonb" })
	userInfo: TCurrentTokenUser;      // ← the full user snapshot

	@Column({
		name: "expiry_time",
		type: "timestamptz",
		default: () => "CURRENT_TIMESTAMP + INTERVAL '1 hour'",
	})
	expiryTime: Date;

	@Column({ name: "refresh_count", type: "int", default: 0 })
	refreshCount: number;

	@Column({ type: "varchar", default: ESessionStatus.ACTIVE })
	status: ESessionStatus;

	@Column({ name: "user_id", type: "uuid" })
	userId: string;

	@ManyToOne(() => User, (user) => user.sessions, { onDelete: "CASCADE" })
	@JoinColumn({ name: "user_id" })
	user?: User;
}
```

Status enum (`packages/be/src/utils/enums/user.enum.ts`):

```ts
export enum ESessionStatus {
	ACTIVE = "ACTIVE",
	TERMINATED = "TERMINATED",
	EXPIRED = "EXPIRED",
	DELEGATION_EXPIRED = "DELEGATION_EXPIRED",
	LOGGED_OUT = "LOGGED_OUT",
}
```

Key points:
- The user profile is read **straight from `session.userInfo`** on every request — there is no per-request user/permission DB join.
- `(userId, device)` is unique → one session per user per device.
- Default session lifetime is **1 hour**.

### How a session gets created (login trace)

`apps/server/iam/src/module/auth/services/auth.service.ts`:

```ts
const session = await this.authRepository.createSession(
	user.email,
	user.id,
	User.toTokenPayload(user),   // ← builds the userInfo snapshot
	this.getClientIp() || "Unknown device",
	manager,
);
const { token, refreshToken } = this.generateToken({ id: session.id });  // ← token carries session.id
return { token, refreshToken };
```

`createSession` (`auth.repository.ts`) writes that `TCurrentTokenUser` straight into `userInfo`. The same path is used by signup and the Fayda / eTrade SSO services.

---

## 4. The stored payload — `TCurrentTokenUser`

File: `packages/be/src/modules/auth/types/current-user.type.ts`

```ts
export type TCurrentTokenUser = {
	id: string;
	email: string;
	name: LocaleValidationDto;
	sharepointId?: string;
	userType: EUserType;
	status: EUserStatus;
	hasSetPassword: boolean;
	hasFinishedRegistration: boolean;
	hasFinishedDMSOnboarding: boolean;
	username: string;
	phoneNumber: string;
	roles: { key: string; id: string }[];
	permissions: { key: string; id: string }[];
	employee: {
		id: string;
		organizationId: string;
		unitId: string;
		name: LocaleValidationDto;
		positions: {                       // ← ARRAY (plural)
			id: string;                    // Position.id
			key: string;
			name: LocaleValidationDto;
			employeePositionId: string;    // EmployeePosition.id
			hasDelegated: boolean;
			delegationDeadline: Date;
			delegationStartDate: Date;
			projectId: string;
			isDelegate: boolean;
			delegatorId?: string;
			rank: number;
			parentPositionId: string;
			permissions: { key: string; id: string }[];
			positionType: PositionType;
		}[];
	}[];                                   // ← employee is also an ARRAY
};
```

This snapshot is produced by `User.toTokenPayload(user)` (`packages/be/src/entities/iam/user/user.entity.ts`). What it includes:
- Only **current** employees (`isCurrent`).
- Only **current + approved** positions, sorted non-delegates first.
- `roles` and `permissions` flattened/deduped (position perms merged with positionType perms).

Note the two id fields here — they are the source of the whole `id` distinction below:

```ts
// user.entity.ts — inside toTokenPayload()
id: position?.positionId,          // → Position.id        (the seat)
employeePositionId: position?.id,  // → EmployeePosition.id (the assignment)
```

---

## 5. How the guard parses it

File: `packages/be/src/modules/auth/services/jwt.guard.ts` (global `APP_GUARD`).

### `canActivate` — the request path

1. **`@IsPublic()`?** → return `true`, skip everything.
2. Extract `Bearer` token and `x-current-unit-id`.
3. `verifyToken(token)` → `{ id }` (the session id).
4. Load `Session` by `id`. Missing → `401 invalid session`.
5. `status !== ACTIVE` → `401 invalid session`.
6. Missing/past `expiryTime` → **auto-set status `EXPIRED`** + `401 session expired`.
7. `parseToken(request, session.userInfo, session.id)` → builds `TCurrentUser` (see below).
8. If the resolved position's `delegationDeadline` is past → **auto-set status `DELEGATION_EXPIRED`** + `401 session expired`.
9. Set `request.user`, `request.auditUser`, `request.auditFilter`, `request.currentUnitId`.

```ts
request.user = user;

request.auditUser = {
	sessionId: session.id,
	userId: request.user.id,
	username: request.user.username,
	name: request.user.name,
	email: request.user.email,
	employeeId: request.user.employee?.id,
	positionId: request.user.employee?.position?.id,
	employeePositionId: request.user.employee?.position?.employeePositionId,
};

request.auditFilter = { userId: request.user.id };
```

### `parseToken` — collapsing the snapshot into one position

This is where the `positions[]` array becomes a single `position`, chosen from the tenant headers.

```ts
const delegatorId = request.headers[DELEGATOR_POSITION_ID] as string; // x-delegated-position-id
const projectId   = request.headers[CURRENT_PROJECT_ID]   as string;  // x-current-project-id
const positionId  = request.headers[CURRENT_POSITION_ID]  as string;  // x-current-position-id

const emp =
	user.employee?.find((e) => e.positions?.find((p) => p?.id === positionId)) ||
	user.employee?.[0];

position: emp.positions?.find((p) => {
	if (delegatorId && projectId) return p.id === delegatorId && p.projectId === projectId;
	if (delegatorId)              return p.employeePositionId === delegatorId;
	if (projectId)                return p.projectId === projectId;
	if (positionId)               return p.id === positionId;
}) || emp.positions[0],

delegatedPositions: emp.positions.filter((p) => p.isDelegate),
```

**Employee selection:** the employee that owns a position whose `id` matches `x-current-position-id`; otherwise the first employee.

**Position priority ladder** (first match wins):

| # | Headers present | Match |
|---|---|---|
| 1 | `x-delegated-position-id` **and** `x-current-project-id` | `p.id === delegatorId && p.projectId === projectId` |
| 2 | `x-delegated-position-id` only | `p.employeePositionId === delegatorId` |
| 3 | `x-current-project-id` only | first `p.projectId === projectId` |
| 4 | `x-current-position-id` only | `p.id === positionId` |
| 5 | none / no match | `positions[0]` (first position) |

> ⚠️ **Asymmetry to remember:** cases 1 and 4 match against `p.id` (the Position id), but case 2 matches against `p.employeePositionId` (the assignment id). Pass the right id for the header you're using.

`parseToken` also injects `sessionId` and computes `delegatedPositions` (all positions where `isDelegate === true`).

---

## 6. The parsed payload — `TCurrentUser`

File: `packages/be/src/modules/auth/types/current-user.type.ts` — this is what `@CurrentUser()` returns.

```ts
export type TCurrentUser = {
	id: string;
	email: string;
	name: LocaleValidationDto;
	sharepointId?: string;
	userType: EUserType;
	status: EUserStatus;
	username: string;
	phoneNumber: string;
	sessionId: string;                 // ← added by parseToken
	hasFinishedRegistration: boolean;
	hasFinishedDMSOnboarding: boolean;
	roles: { key: string; id: string }[];
	permissions: { key: string; id: string }[];
	employee: {                        // ← SINGLE object (not array)
		id: string;
		organizationId: string;
		unitId: string;
		name: LocaleValidationDto;
		position: {                    // ← SINGLE object (not array)
			id: string;
			key: string;
			employeePositionId: string;
			name: LocaleValidationDto;
			isDelegate: boolean;
			hasDelegated: boolean;
			delegatorId?: string;
			rank: number;
			delegationDeadline: Date;
			delegationStartDate: Date;
			projectId?: string;
			parentPositionId: string;
			permissions: { key: string; id: string }[];
			positionType: PositionType;
		};
		delegatedPositions?: {         // ← positions where isDelegate === true
			id: string;
			key: string;
			employeePositionId: string;
			isDelegate: boolean;
			delegationDeadline: Date;
			delegationStartDate: Date;
			delegatorId?: string;
			parentPositionId: string;
			permissions: { key: string; id: string }[];
		}[];
	};
};
```

Differences from the stored `TCurrentTokenUser`:
- `employee` is a **single object**, not an array.
- `position` is a **single object**, not an array — selected by the header ladder.
- Adds `sessionId` and `delegatedPositions[]`.

---

## 7. Using `@CurrentUser()`

Decorator: `packages/be/src/modules/auth/decorators/current-user.decorator.ts`

```ts
export const CurrentUser = createParamDecorator(
	(data: unknown, ctx: ExecutionContext): TCurrentUser =>
		ctx.switchToHttp().getRequest().user,
);
```

It just returns `request.user`. Use it as a controller param:

```ts
@Post()
async create(
	@Body() dto: PlanRequestDto,
	@CurrentUser() user: TCurrentUser,
) {
	dto.createdById = user.employee.position.employeePositionId;
	return this.planService.create(dto, user);
}
```

Real usages in the codebase:

```ts
// user.id — apps/server/iam/.../user-document.controller.ts
itemData.userId = user.id;

// employeePositionId — apps/server/performance/.../plan.controller.ts
itemData.createdById = user.employee.position.employeePositionId;

// all ids side by side — apps/server/chronicle/.../metabase-dashboard.service.ts
const employeePositionId = user.employee.position.employeePositionId;
const employeeId         = user.employee.id;
const userId             = user.id;
const positionId         = user.employee.position.id;
const unitId             = user.employee.unitId;
```

---

## 8. The id difference (the headline question)

Entity chain:

```
User ──1:N──▶ Employee ──1:N──▶ EmployeePosition ──N:1──▶ Position
```

- A **User** is one person / login. The same person can be an **Employee** in several organizations.
- An **Employee** can hold several positions; each holding is one **EmployeePosition** row (the junction, carrying delegation/start/end metadata).
- A **Position** is the reusable org-chart "seat" (e.g. "Director of X"), independent of who occupies it.

| Field | Backing entity | What it identifies | Use it when |
|---|---|---|---|
| `user.id` | `User` | the **person / login account** | tying data to the human/account — e.g. `userId`, document ownership, "who logged in" |
| `user.employee.id` | `Employee` | the person's **membership in one organization** | scoping to org membership; appears mostly in services, rarely in controllers |
| `user.employee.position.id` | `Position` | the **org-chart seat** (shared definition) | referencing the role/seat itself (rank, parent, key) |
| `user.employee.position.employeePositionId` | `EmployeePosition` | **this employee's assignment to that seat** (carries delegation) | the **acting actor** — `createdById`, `teamLeaderId`, approvals, "who is acting in this seat right now" |

**Proof of the `id` vs `employeePositionId` split** — from `User.toTokenPayload` (`user.entity.ts`):

```ts
id: position?.positionId,          // Position.id        → user.employee.position.id
employeePositionId: position?.id,  // EmployeePosition.id → user.employee.position.employeePositionId
```

### Rule of thumb

- Recording **who did something** in the org (authorship, assignment, workflow actor) → `user.employee.position.employeePositionId`.
- Tying something to the **person/account** (login, personal documents) → `user.id`.
- Describing the **role/seat** abstractly → `user.employee.position.id`.
- Scoping to an **org membership** → `user.employee.id` (+ `user.employee.organizationId` / `unitId`).

---

## 9. Bypassing the guards

- **`@IsPublic()`** (`decorators/public.decorator.ts`) — short-circuits *both* global guards before any token work. Apply on a route method or a whole controller.
- **`HasActiveDelegationGuard`** (second global guard) blocks a user whose current position has been delegated away:
  - `position.hasDelegated` → `403 user_has_active_delegation`
  - `delegationDeadline` passed → terminates delegation sessions + `403 user_delegation_deadline_passed`
  - `delegationStartDate` in the future → `403 user_delegation_not_started_yet`
  - Bypass with **`@SkipDelegationCheck()`**.

---

## 10. Worked example

**Request** — a user who holds two positions, acting as a specific one:

```http
POST /api/plan
Authorization: Bearer <access-token>      # token payload = { id: "<sessionId>" }
x-current-position-id: 7c1e...-pos-A       # matches Position.id of seat A
x-current-unit-id: 9f3a...-unit
```

**Guard resolution:**
1. `verifyToken` → `{ id: "<sessionId>" }`.
2. Load `iam.sessions` row → `status ACTIVE`, not expired.
3. `parseToken` reads `x-current-position-id = 7c1e...-pos-A`. Employee = the one owning that position. Ladder case 4 → `position = positions.find(p => p.id === "7c1e...-pos-A")`.
4. `request.user` (`TCurrentUser`) now has a single `employee.position` = seat A.

**Controller:**

```ts
@Post()
async create(@Body() dto: PlanRequestDto, @CurrentUser() user: TCurrentUser) {
	// authored by the assignment the user is acting as (seat A's EmployeePosition row)
	dto.createdById = user.employee.position.employeePositionId;
	return this.planService.create(dto, user);
}
```

If instead the client sent **no** position headers, the ladder falls through to case 5 (`positions[0]`) — the user's first/highest-ranked position.
