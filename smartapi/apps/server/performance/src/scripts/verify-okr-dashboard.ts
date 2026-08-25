/**
 * Smoke-test every OKR dashboard SQL query against Postgres.
 *
 * Run from apps/server/performance:
 *   APP_NAME=performance pnpm exec ts-node -r tsconfig-paths/register src/scripts/verify-okr-dashboard.ts
 */
import "dotenv/config";
import { EPlanTimeframe } from "@/so/utils/enums/performance/plan.enum";
import dataSource from "@/so/modules/typeorm/typeorm.config";
import { OkrDashboardReportRepository } from "../module/okr/repositories/okr-dashboard-report.repository";
import {
	getAllOkrDashboardQueryBindings,
	validateAllOkrDashboardQueryBindings,
} from "../module/okr/utils/okr-dashboard-query-bindings.util";
import { validateAllOkrReportV2QueryBindings } from "../module/okr/utils/okr-report-v2-query-bindings.util";

const PLAN_YEAR_ID = "7844db0f-0a71-4bd4-99f3-53855c33699c";
const PLAN_YEAR_ID_ALT = "bdd7fd9e-a775-44c3-8f6d-7ce8b62a5f6c";
const DEPUTY_POSITION_ID = "267cd7fc-d44a-4a03-b730-36d5245e078b";
const DIRECTOR_POSITION_ID = "f931302c-85cf-4721-82ff-5c907a75efa5";
const TEAM_LEAD_POSITION_ID = "d306252b-f850-4b1d-928e-6da95ab48265";
const EMPLOYEE_POSITION_ID = "91a50e3b-5c68-4431-b5dd-f131f3c2bb2a";

const run = async () => {
	console.log("Validating SQL placeholder counts + gaps...");
	validateAllOkrDashboardQueryBindings();
	console.log("  OK — legacy dashboard bindings are contiguous and typed\n");

	console.log("Validating v2 repository SQL placeholder counts + gaps...");
	await validateAllOkrReportV2QueryBindings();
	console.log("  OK — v2 repository bindings are contiguous and typed\n");

	await dataSource.initialize();

	let passed = 0;
	let failed = 0;

	console.log("Executing raw SQL bindings...");
	for (const binding of getAllOkrDashboardQueryBindings()) {
		try {
			await dataSource.query(binding.sql, [...binding.params]);
			passed += 1;
			console.log(`  ✓ ${binding.label}`);
		} catch (error) {
			failed += 1;
			const message = error instanceof Error ? error.message : String(error);
			console.error(`  ✗ ${binding.label}: ${message}`);
		}
	}

	const repo = new OkrDashboardReportRepository(dataSource);

	const repositoryCases: Array<{ label: string; run: () => Promise<unknown> }> =
		[
			{
				label: "deputy summary",
				run: () =>
					repo.getDeputyDashboard({
						planYearId: PLAN_YEAR_ID,
						parentPositionId: DEPUTY_POSITION_ID,
					}),
			},
			{
				label: "deputy summary + monthly timeframe",
				run: () =>
					repo.getDeputyDashboard({
						planYearId: PLAN_YEAR_ID,
						parentPositionId: DEPUTY_POSITION_ID,
						timeframe: EPlanTimeframe.MONTHLY,
						month: 1,
					}),
			},
			{
				label: "deputy position drill-down",
				run: () =>
					repo.getDeputyDashboard({
						planYearId: PLAN_YEAR_ID,
						parentPositionId: DEPUTY_POSITION_ID,
						positionId: DIRECTOR_POSITION_ID,
					}),
			},
			{
				label: "director summary",
				run: () =>
					repo.getDirectorDashboard({
						planYearId: PLAN_YEAR_ID,
						parentPositionId: DIRECTOR_POSITION_ID,
					}),
			},
			{
				label: "director summary + monthly timeframe",
				run: () =>
					repo.getDirectorDashboard({
						planYearId: PLAN_YEAR_ID,
						parentPositionId: DIRECTOR_POSITION_ID,
						timeframe: EPlanTimeframe.MONTHLY,
						month: 1,
					}),
			},
			{
				label: "team-lead summary",
				run: () =>
					repo.getTeamLeadDashboard({
						planYearId: PLAN_YEAR_ID,
						parentPositionId: TEAM_LEAD_POSITION_ID,
					}),
			},
			{
				label: "team-lead summary + monthly timeframe",
				run: () =>
					repo.getTeamLeadDashboard({
						planYearId: PLAN_YEAR_ID,
						parentPositionId: TEAM_LEAD_POSITION_ID,
						timeframe: EPlanTimeframe.MONTHLY,
						month: 1,
					}),
			},
			{
				label: "employee dashboard",
				run: () =>
					repo.getEmployeeDashboard({
						planYearId: PLAN_YEAR_ID,
						positionId: TEAM_LEAD_POSITION_ID,
						employeePositionId: EMPLOYEE_POSITION_ID,
					}),
			},
			{
				label: "employee dashboard (alt plan year)",
				run: () =>
					repo.getEmployeeDashboard({
						planYearId: PLAN_YEAR_ID_ALT,
						positionId: TEAM_LEAD_POSITION_ID,
						employeePositionId: EMPLOYEE_POSITION_ID,
					}),
			},
			{
				label: "employee dashboard + monthly timeframe",
				run: () =>
					repo.getEmployeeDashboard({
						planYearId: PLAN_YEAR_ID,
						positionId: TEAM_LEAD_POSITION_ID,
						employeePositionId: EMPLOYEE_POSITION_ID,
						timeframe: EPlanTimeframe.MONTHLY,
						month: 1,
					}),
			},
		];

	console.log("\nExecuting repository methods...");
	for (const testCase of repositoryCases) {
		try {
			await testCase.run();
			passed += 1;
			console.log(`  ✓ ${testCase.label}`);
		} catch (error) {
			failed += 1;
			const message = error instanceof Error ? error.message : String(error);
			console.error(`  ✗ ${testCase.label}: ${message}`);
		}
	}

	await dataSource.destroy();

	console.log(`\n${passed} passed, ${failed} failed`);
	process.exit(failed > 0 ? 1 : 0);
};

run().catch((error) => {
	console.error(error);
	process.exit(1);
});
