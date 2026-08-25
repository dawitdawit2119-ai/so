# iam-v2

Package-consumer sibling of [`apps/server/iam`](../iam). Where `iam`  owns the IAM
domain as embedded source, `iam-v2` imports it as a published package:
`@tria-plc/iamapi-common` (extracted from this same monorepo — see its own
README). This app is a bare skeleton: `IamModule` wired in, no domain modules
yet.


The base IAM seed (permissions, roles, role-permissions, position-types,
applications, org-types, sub-cities, superadmin org/unit/user) is baked into
the package itself and seeds automatically via `IamModule.forRoot({})` — no
local copy needed. `iam-v2`'s own `IamModule.forRoot()` options are only for
domain-specific permissions this app adds later.

## Local packages

`@tria-plc/iamapi-common` and its required peer `@tria-plc/api-common` are
vendored as `npm pack` tarballs under `../../../local-packages/` and pinned
via `pnpm.overrides` in the smartapi root `package.json` (same pattern as the
`fhcapi` repo).

To bump either package after a change upstream:

```bash
../../../local-packages/update.sh iamapi-common   # or:  api-common.
cd ../../.. && pnpm install
```

## Dev

```bash
cp .env.example .env   # fill in DB / JWT / RabbitMQ / MinIO values
pnpm --filter iam-v2 run build
pnpm --filter iam-v2 run iam:migration:run   # applies iamapi-common's own migrations
pnpm --filter iam-v2 run iam:seed:run        # seeds the built-in IAM data
pnpm --filter iam-v2 run start:dev
```

Requires Postgres (schema `iam_v2` — separate from `iam`'s own `iam` schema
so both can run against the same database) and RabbitMQ reachable at
`RABBITMQ_URL` (iamapi-common's services publish audit events there).

Swagger: `http://localhost:3011/docs`
