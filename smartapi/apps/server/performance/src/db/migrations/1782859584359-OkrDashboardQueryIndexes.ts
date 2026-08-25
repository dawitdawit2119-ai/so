import { MigrationInterface, QueryRunner } from "typeorm";

export class OkrDashboardQueryIndexes1782859584359
	implements MigrationInterface
{
	name = "OkrDashboardQueryIndexes1782859584359";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE INDEX IF NOT EXISTS "IDX_expectation_detail_task_id" ON "performance"."expectation" ("detail_task_id")`,
		);
		await queryRunner.query(
			`CREATE INDEX IF NOT EXISTS "IDX_expectation_participant_id" ON "performance"."expectation" ("detail_task_participant_id")`,
		);
		await queryRunner.query(
			`CREATE INDEX IF NOT EXISTS "IDX_expectation_timeframe_year_month" ON "performance"."expectation" ("timeframe", "year", "month")`,
		);
		await queryRunner.query(
			`CREATE INDEX IF NOT EXISTS "IDX_goal_plan_year_position" ON "performance"."goal" ("plan_year_id", "position_id")`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`DROP INDEX IF EXISTS "performance"."IDX_goal_plan_year_position"`,
		);
		await queryRunner.query(
			`DROP INDEX IF EXISTS "performance"."IDX_expectation_timeframe_year_month"`,
		);
		await queryRunner.query(
			`DROP INDEX IF EXISTS "performance"."IDX_expectation_participant_id"`,
		);
		await queryRunner.query(
			`DROP INDEX IF EXISTS "performance"."IDX_expectation_detail_task_id"`,
		);
	}
}
