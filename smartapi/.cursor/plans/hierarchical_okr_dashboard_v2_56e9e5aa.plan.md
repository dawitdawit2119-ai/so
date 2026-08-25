---
name: Hierarchical Okr Dashboard V2
overview: Implement a unified, hierarchical OKR dashboard API for the performance module with clean architecture, strict scope validation, and SQL/TypeORM-backed real data retrieval from Postgres.
todos:
  - id: add-unified-dashboard-endpoint
    content: Add unified v2 dashboard endpoint with compatibility aliases
    status: completed
  - id: implement-context-resolver
    content: Implement context/role resolution and subtree validation service
    status: completed
  - id: extend-filter-contract
    content: Add and validate additive query filters for hierarchy, sorting, pagination, and time windows
    status: completed
  - id: wire-real-db-queries
    content: Implement/compose repository SQL queries for director/team/expert cards and trends from Postgres
    status: completed
  - id: enforce-authz
    content: Restore and enforce permission + scope checks on v2 dashboard routes
    status: completed
  - id: shape-ui-friendly-response
    content: Return discriminated response metadata and card payloads for tables/charts
    status: completed
  - id: add-tests-and-verify
    content: Add tests and run lint/type/test verification for modified files
    status: completed
isProject: false
---

# Hierarchical OKR Dashboard V2 Plan

## Goal
Build a production-safe, clean-code dashboard implementation that serves real data from Postgres and supports hierarchical drill-down (deputy -> director -> team lead -> employee) with consistent filtering and backward compatibility.

## Scope and Constraints
- No mocked or hardcoded dashboard data; every card must be computed from DB queries.
- Keep existing response contracts backward compatible where endpoints already exist.
- Additive API evolution only (no destructive signature/schema changes).
- Reuse existing dashboard filter and SQL utilities where possible.

## Implementation Approach

### 1) Introduce a unified hierarchical dashboard entrypoint
- Add a new endpoint in [`/home/leul/smartapi/apps/server/performance/src/module/okr/controllers/okr-report-v2.controller.ts`](/home/leul/smartapi/apps/server/performance/src/module/okr/controllers/okr-report-v2.controller.ts):
  - `GET /api/okr-reports/v2/dashboard/:planYearId`
- Keep existing role endpoints (`deputy`, `director`, `team-lead`, `employee`) as compatibility aliases that delegate internally.

### 2) Build a strict context-resolution layer (clean separation)
- Add a dedicated resolver service (new file under `services/`) to:
  - Resolve active scope from `currentUser.employee.position`.
  - Optionally apply `contextPositionId` and validate it is within caller subtree.
  - Resolve effective dashboard mode from the scoped position type (`deputy/director/teamLeader/employee`).
- Reuse recursive-subtree SQL patterns from [`/home/leul/smartapi/apps/server/performance/src/module/okr/utils/okr-dashboard-report-query.util.ts`](/home/leul/smartapi/apps/server/performance/src/module/okr/utils/okr-dashboard-report-query.util.ts).

### 3) Standardize filter contract with validation
- Extend the existing DTO in [`/home/leul/smartapi/apps/server/performance/src/module/okr/dtos/request/okr-dashboard-report.dto.ts`](/home/leul/smartapi/apps/server/performance/src/module/okr/dtos/request/okr-dashboard-report.dto.ts) additively:
  - `contextPositionId?`, optional list controls (`page`, `limit`, `sortBy`, `sortOrder`, `search`, `top`), and optional `quarter/monthFrom/monthTo` for richer period slicing.
- Keep existing keys (`positionId`, `employeeId`, `employeePositionId`, `timeframe`, `year`, `month`, `week`) unchanged.
- Add guardrails for invalid filter combinations (e.g., `employeeId` in non-team contexts) with explicit `BadRequestException` messages.

### 4) Reuse and unify dashboard filter builders
- Reuse/refactor logic from [`/home/leul/smartapi/apps/server/performance/src/module/okr/utils/okr-dashboard-filter.util.ts`](/home/leul/smartapi/apps/server/performance/src/module/okr/utils/okr-dashboard-filter.util.ts).
- Ensure one canonical builder produces applied filters for all dashboard modes.
- Continue returning `appliedFilter` in responses for traceability.

### 5) Implement card endpoints using real SQL-backed data
- Keep a hybrid design:
  - One summary endpoint for lightweight KPIs.
  - Dedicated endpoints for heavy cards/lists/charts (team-leader table, expert table, trends).
- Execute all cards from DB through repository queries in [`/home/leul/smartapi/apps/server/performance/src/module/okr/repositories/okr-report-v2.repository.ts`](/home/leul/smartapi/apps/server/performance/src/module/okr/repositories/okr-report-v2.repository.ts) and/or the mature v1 repository patterns in [`/home/leul/smartapi/apps/server/performance/src/module/okr/repositories/okr-dashboard-report.repository.ts`](/home/leul/smartapi/apps/server/performance/src/module/okr/repositories/okr-dashboard-report.repository.ts).
- For director view requirements:
  - Team leaders progress vs expectation/achievement.
  - Experts progress vs expectation/achievement.
  - Top performers query (`ORDER BY progress DESC LIMIT 3`).
  - Full expert list sortable ascending/descending and paginated.

### 6) Time-window filtering enhancements (non-breaking)
- Preserve existing timeframe enum behavior.
- Add query-level period composition for requested windows:
  - Quarterly via `quarter`.
  - 6-month and 9-month via `monthFrom/monthTo` (or equivalent additive params).
- Implement in SQL where clauses using expectation/date fields without changing DB schema.

### 7) Authorization and safe access control
- Reinstate proper permission guards on v2 dashboard routes.
- Enforce subtree scope checks server-side regardless of query params.
- Reject role escalation attempts (e.g., employee requesting director scope outside subtree).

### 8) Response shaping for UI friendliness
- Return discriminated payload metadata:
  - `dashboardRole`, `view`, `context`, `appliedFilter`.
- Keep card payloads table/chart ready (totals, percentages, trend arrays) and avoid frontend post-processing complexity.

### 9) Verification and quality gates
- Add/extend unit tests for:
  - context resolution,
  - subtree authorization,
  - filter parsing/validation,
  - role-to-query-family selection,
  - sorting and top-performer logic.
- Run targeted tests in `apps/server/performance` and verify representative API responses are DB-driven (not empty/default placeholders).
- Ensure no lint/type regressions in changed files.

## Data Flow
```mermaid
flowchart TD
    client[ClientDashboard] --> controller[OkrReportV2Controller]
    controller --> resolver[DashboardContextResolver]
    resolver --> authScope[ValidateUserSubtreeScope]
    authScope --> filterBuilder[BuildAppliedFilter]
    filterBuilder --> service[OkrReportV2Service]
    service --> repo[OkrDashboardRepositories]
    repo --> sql[SQLReportQueries]
    sql --> pg[(PostgresPerformanceAndIamSchemas)]
    pg --> repo
    repo --> service
    service --> response[DiscriminatedDashboardPayload]
    response --> client
```

## Blast Radius (Expected Files)
- Controller: [`/home/leul/smartapi/apps/server/performance/src/module/okr/controllers/okr-report-v2.controller.ts`](/home/leul/smartapi/apps/server/performance/src/module/okr/controllers/okr-report-v2.controller.ts)
- Service: [`/home/leul/smartapi/apps/server/performance/src/module/okr/services/okr-report-v2.service.ts`](/home/leul/smartapi/apps/server/performance/src/module/okr/services/okr-report-v2.service.ts)
- Repository: [`/home/leul/smartapi/apps/server/performance/src/module/okr/repositories/okr-report-v2.repository.ts`](/home/leul/smartapi/apps/server/performance/src/module/okr/repositories/okr-report-v2.repository.ts)
- SQL query files under `report-v2/` and/or reused v1 query utilities.
- DTOs/types/filter utilities in `dtos/request`, `dtos/response`, and `utils/`.
- Module wiring in [`/home/leul/smartapi/apps/server/performance/src/module/okr/okr.module.ts`](/home/leul/smartapi/apps/server/performance/src/module/okr/okr.module.ts).
- Tests in corresponding `*.spec.ts` files.

## Out of Scope
- DB schema/migration generation.
- Frontend chart rendering implementation.
- Destructive refactors to unrelated modules.

## Migration/Schema Note
This plan is designed to avoid schema changes. If implementation reveals missing persisted fields needed for required filters or rankings, I will explicitly flag migration needs for manual creation before any schema-affecting work proceeds.