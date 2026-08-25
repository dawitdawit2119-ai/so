# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository layout

NestJS monorepo orchestrated by **Turborepo** + **pnpm** workspaces (`pnpm-workspace.yaml`). Three workspace roots:

- `apps/server/*` — independently deployable NestJS services: `iam`, `record`, `booking`, `chronicle`, `performance`, `bot`, `dms`, `rent-calculator`. Each has its own `package.json`, `nest-cli.json`, `tsconfig.json`, and `src/db/migrations`.
- `packages/be` (`@smart-office/be`) — **shared backend library** consumed by every app via the path alias `@/so/*` (mapped to `packages/be/src/*` in each app's `tsconfig.json`). Holds all TypeORM entities, the JWT/permission/tenant guards, the generic CRUD framework, MinIO, RabbitMQ audit (`mezgeb`), notification, diagnostics, and shared utils. It is imported as a workspace dep, **not built** — apps consume the TS sources directly.
- `packages/typescript-config` — shared `tsconfig` bases.

## Common commands

Run from the **repo root** (Turbo fans out to all workspaces)::

```bash
pnpm install              # install all workspaces
pnpm run build            # turbo build (runs `nest build` in each app)
pnpm run dev              # turbo dev (persistent watch mode)
pnpm run lint             # turbo lint
pnpm run check-types      # turbo tsc --noEmit
pnpm run format           # biome format --write .
```

Run from **a specific app directory** (`apps/server/<app>`):

```bash
pnpm run start:dev        # nest start --watch
pnpm run start:debug      # with --debug
pnpm run start:prod       # node dist/apps/server/<app>/src/main.js
pnpm run build            # nest build for just this app

# TypeORM migrations (each app has its own migrations folder)
pnpm run migration:run
pnpm run migration:generate   # builds first, then generates against current entities
pnpm run migration:create
pnpm run migration:revert
```

Tests use Jest configured inline in each app's `package.json` (`testRegex: .*\.spec\.ts$`, `rootDir: src`). There is **no root-level test script**; run `pnpm exec jest <pattern>` from inside an app to run a single spec.

## Startup order

`iam` must be started before the other services — they read user/permission/organization-structure data seeded and exposed by IAM, and `SharedAuthModule` validates sessions against the IAM-owned `Session` table via the shared TypeORM connection. The README calls this out explicitly.

## Architecture: how the apps fit together

### Shared TypeORM configuration

All apps use **one** `DataSource` definition: `packages/be/src/modules/typeorm/typeorm.config.ts`. It picks up the running app via `process.env.APP_NAME` to locate migrations/seeds (`apps/server/${APP_NAME}/src/db/...`) and switches paths for in-container vs local runs via `DEPLOYMENT_DEVICE=server`. Each schema (`iam`, `record`, `chronicle`, `dms`, `performance`, `booking`) is a separate Postgres schema in the same database, selected per-app via `DATABASE_SCHEMA`. Entities are loaded by glob from `packages/be/src/entities/**/*.entity.{ts,js}` so any app sees every entity — schema isolation is what keeps them apart.

When generating a migration, the npm script does `pnpm run build && typeorm migration:generate ...`. The build step is required because the CLI reads compiled `.js` from `dist/`, not the TS sources.

### Auth & request context (the most important shared concern)

`SharedAuthModule` (`packages/be/src/modules/auth/shared-auth.module.ts`) is imported by every app and registers two global guards via `APP_GUARD`:

1. **`JwtGuard`** — extracts the bearer token, verifies it with `JWT_ACCESS_TOKEN_SECRET` (see `utils/token.ts`), then loads a `Session` row from the DB. The session must exist, be `ACTIVE`, and not expired; expired sessions are auto-marked `EXPIRED`. The guard then attaches `request.user` (a `TCurrentUser` reconstructed from `session.userInfo` plus tenant headers) and `request.auditUser` / `request.auditFilter` for downstream auditing. Bypass with `@IsPublic()` on a route.
2. **`HasActiveDelegationGuard`** — blocks users whose position is currently delegated out. Bypass with `@SkipDelegationCheck()`.

Tenant/position context comes from request headers (constants in `utils/constants/tenant.constant.ts`):
- `x-organization-tenant-key`, `x-current-unit-id`, `x-tenant-id`
- `x-current-position-id`, `x-current-project-id`, `x-delegated-position-id`

`JwtGuard.parseToken` uses these headers to pick which `employee.position` to surface on `request.user` when a user has multiple positions.

Authorization is per-route via the **mixin guard** `PermissionGuard(['perm.key'])` from `auth/services/permission.guard.ts` — pass an array of permission keys; the user must have at least one (checked against both their direct permissions and their position's permissions). For programmatic checks use `checkUserPermission(user, ids)`.

### Generic CRUD framework

`packages/be/src/utils/crud/` provides a controller/service/repository trio used everywhere to scaffold standard endpoints:

- `TEntityCrudController(options)` — factory returning a controller class with `GET / GET /:id / POST / PUT /:id / DELETE /:id`. Each method is gated by `PermissionGuard(options.<verb>Permission)` and can be opted into `@IsPublic()` via `is<Verb>Public`. DTO classes passed via `createDto`/`updateDto` are validated with `validateDto()`.
- `TEntityCrudService<T>` — calls a `TEntityCrudRepository<T>` and emits audit events to the RabbitMQ `AUDIT_QUEUE` via the injected `AUDIT_SERVICE` client (most emissions are currently commented out — be aware before re-enabling).
- Variants: `TRelationCrudController`, `TExtraCrudController`, `TFileCrudController` (MinIO-backed).

Concrete app modules subclass these — check existing modules in `apps/server/iam/src/module/*` for patterns before writing a new endpoint by hand.

### Cross-service communication

- **Audit pipeline**: services emit audit commands over RabbitMQ (`mezgeb` module, queue `AUDIT_QUEUE`, injection token `ERmqInjectionToken.AUDIT_SERVICE`). The `record`-side listener consumes them. Configure `RABBITMQ_URL`.
- **Diagnostics**: every app registers `DiagnosticsModule.register({ appName, downstreamTargets })` listing the other services it talks to (URLs from `*_BASE_URL` / `*_SERVICE_URL` env vars). This powers a `/diagnostics` health endpoint that probes downstream targets.
- **Direct HTTP**: services call each other via the `*_BASE_URL` env vars (e.g. `RECORD_BASE_URL`, `IAM_BASE_URL`, `DMS_BASE_URL`, `CHRONICLE_BASE_URL`).
- **File storage**: `FileUploadModule` wraps MinIO via `nestjs-minio-client`.

### Bootstrap conventions (see `apps/server/iam/src/main.ts`)

Every app:
- Sets global prefix `api`, enables CORS using `FRONTEND_URLS` env (comma-separated) with a hardcoded fallback list.
- Mounts `body-parser` with a 75mb limit (replaces the default).
- Uses a global `ValidationPipe({ whitelist: true, transform: true })` and the shared `HttpExceptionFilter`.
- Connects an RMQ microservice on `RABBITMQ_URL`.
- Mounts Swagger at `/docs` (only when `NODE_ENV !== 'production'`) with the tenant headers registered as global parameters.

## Tooling notes

- **Formatter/linter**: Biome (`biome.json`) — tabs, double quotes, organize imports on. There's also a `prettier` dep but Biome is the configured formatter via the root `format` script.
- **Husky** `pre-commit` runs `pnpm run format` against staged JS/TS/JSON/CSS/MD/YAML and re-stages them.
- **Path alias**: always import shared code as `@/so/...` from inside an app (mapped to `packages/be/src/*`). Don't use relative paths across the workspace boundary.
- **TS config quirks**: app tsconfigs set `strictNullChecks: false` and `noImplicitAny: false` — don't expect strict-mode behavior, and don't silently rely on it when adding new code.
- **CI/CD**: `.github/workflows/deploy.yaml` builds one shared image and deploys all services as a docker-compose project on a self-hosted runner for `develop` (dev) / `staging` branches. Per-service Jenkinsfiles also exist (`Jenkinsfile.<Service>`).
- **Docker**: the root `Dockerfile` is multi-stage with a `base` builder that builds every app, then per-service final stages (`iam`, `record`, `booking`, `chronicle`, `performance`, `bot`, `dms`). `docker-compose.yaml` selects targets by name.

## Database setup expectations

Postgres database with these schemas pre-created (one per service domain): `iam`, `record`, `chronicle`, `dms`, `performance`, `booking`. Each app reads `DATABASE_SCHEMA` from its env to scope itself.

## Recipe: Add a field to UnitConfiguration

Three files, always in this order:

**1. Entity** — `packages/be/src/entities/iam/organization-structure/unit-configuration.entity.ts`
Append inside the class after the last `@Column`:
```typescript
@Column({
    type: "boolean",   // or "varchar", "jsonb", etc.
    default: false,
    name: "snake_case_column_name",
})
camelCaseFieldName: boolean;
```

**2. DTO** — `apps/server/iam/src/module/organization-structure/dtos/unit-configuration.dto.ts`
Append inside `UnitConfigurationDto` after the last field:
```typescript
@ApiProperty({ description: "...", required: false })
@IsOptional()
@IsBoolean()   // or @IsString(), @IsEnum(EFoo), etc.
camelCaseFieldName?: boolean;
```

**3. Migration** — `apps/server/iam/src/db/migrations/<TIMESTAMP>-<PascalCaseName>.ts`
Get exact timestamp: `node -e "console.log(Date.now())"` — never round it.
```typescript
import { MigrationInterface, QueryRunner } from "typeorm";

export class PascalCaseName<TIMESTAMP> implements MigrationInterface {
    name = "PascalCaseName<TIMESTAMP>";

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `ALTER TABLE "iam"."unit_configurations" ADD "snake_case_column_name" boolean NOT NULL DEFAULT false`,
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `ALTER TABLE "iam"."unit_configurations" DROP COLUMN "snake_case_column_name"`,
        );
    }
}
```

Apply: `cd apps/server/iam && pnpm run migration:run`
