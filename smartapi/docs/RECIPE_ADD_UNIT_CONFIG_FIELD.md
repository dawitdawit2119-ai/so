# Recipe: Add a Field to UnitConfiguration

Use this guide whenever adding a new boolean (or other typed) configuration flag to the `unit_configurations` table and optionally exposing a paginated list endpoint filtered by that flag.

---

## Overview

`UnitConfiguration` is a OneToOne entity linked to `Unit`. It lives in `packages/be` (shared) but is managed by the `iam` app. Every new field requires four changes: **entity → DTO → migration → run migration**. If you also need a filtered list endpoint, add: **repository method → service method → controller endpoint**.

---

## Step 1 — Entity

**File:** `packages/be/src/entities/iam/organization-structure/unit-configuration.entity.ts`

Append a new `@Column` inside the class body (before the closing `}`):

```typescript
@Column({
    type: "boolean",
    default: false,
    name: "snake_case_column_name",
})
camelCaseFieldName: boolean;
```

Other supported types: `"varchar"`, `"int"`, `"jsonb"`. For nullable columns add `nullable: true` and remove `default`.

---

## Step 2 — DTO

**File:** `apps/server/iam/src/module/organization-structure/dtos/unit-configuration.dto.ts`

Append inside `UnitConfigurationDto` (before the closing `}`):

```typescript
@ApiProperty({ description: "Human readable description", required: false })
@IsOptional()
@IsBoolean()   // or @IsString(), @IsEnum(EFoo), @IsNumber(), etc.
camelCaseFieldName?: boolean;
```

`IsBoolean` is already imported. For other validators, add to the existing `class-validator` import block at the top of the file.

---

## Step 3 — Migration

Get an exact timestamp — never round it:

```bash
node -e "console.log(Date.now())"
```

Create **`apps/server/iam/src/db/migrations/<TIMESTAMP>-<PascalCaseName>.ts`**:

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

For nullable columns, omit `NOT NULL DEFAULT false` in `up` and just `DROP COLUMN` in `down`.

---

## Step 4 — Run Migration

```bash
cd apps/server/iam
pnpm run migration:run
```

---

## Optional: Paginated List Endpoint Filtered by Flag

If you need `GET /unit-configurations/<flag-name>` returning units with the flag set to `true`, add these three changes.

### Repository

**File:** `apps/server/iam/src/module/organization-structure/repositories/unit-configuration.repository.ts`

Add method (import `QueryParamsDto` from `@/so/utils/crud/dtos/query-object.dto` if not already imported):

```typescript
async findUnitsWhere<FlagName>Enabled(
    query: QueryParamsDto<UnitConfiguration>,
) {
    const { skip, take, order } = query;
    const [items, count] = await this.unitRepo.findAndCount({
        where: { camelCaseFieldName: true },
        relations: { unit: true },
        skip,
        take,
        order,
    });
    return { items, count };
}
```

### Service

**File:** `apps/server/iam/src/module/organization-structure/services/unit-configuration.service.ts`

Add method (import `QueryParamsDto` from `@/so/utils/crud/dtos/query-object.dto` if not already imported):

```typescript
async findUnitsWhere<FlagName>Enabled(query: QueryParamsDto<UnitConfiguration>) {
    return this.unitConfRepository.findUnitsWhere<FlagName>Enabled(query);
}
```

### Controller

**File:** `apps/server/iam/src/module/organization-structure/controllers/unit-configuration.controller.ts`

Add imports if not present:

```typescript
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
```

Add endpoint (place before any `@Patch` or `@Delete` endpoints to avoid route shadowing):

```typescript
@Get("<flag-name>")   // e.g. "can-receive-complaint"
@IsPublic()           // remove and add PermissionGuard if auth is required
@ApiPaginationQuery()
async findUnitsWhere<FlagName>Enabled(
    @QueryParams() query: QueryParamsDto<UnitConfiguration>,
) {
    return await this.unitConfService.findUnitsWhere<FlagName>Enabled(query);
}
```

**Route shadowing note:** `@Get(":id/...")` routes conflict with `@Get("<literal>")` only when the literal could be mistaken for a UUID. Place literal routes before parameterized ones.

---

## Verification

```bash
# After migration:
cd apps/server/iam && pnpm run start:dev

# GET filtered list (should return empty initially):
curl http://localhost:<PORT>/api/v1/unit-configurations/can-receive-complaint

# Set flag on an existing config via PUT:
curl -X PUT http://localhost:<PORT>/api/v1/unit-configurations/<id> \
  -H "Content-Type: application/json" \
  -d '{"camelCaseFieldName": true}'

# Re-GET — config should appear in results.
```

---

## Files changed summary

| Step | File |
|------|------|
| Entity | `packages/be/src/entities/iam/organization-structure/unit-configuration.entity.ts` |
| DTO | `apps/server/iam/src/module/organization-structure/dtos/unit-configuration.dto.ts` |
| Migration | `apps/server/iam/src/db/migrations/<TIMESTAMP>-<Name>.ts` |
| Repository (optional) | `apps/server/iam/src/module/organization-structure/repositories/unit-configuration.repository.ts` |
| Service (optional) | `apps/server/iam/src/module/organization-structure/services/unit-configuration.service.ts` |
| Controller (optional) | `apps/server/iam/src/module/organization-structure/controllers/unit-configuration.controller.ts` |
