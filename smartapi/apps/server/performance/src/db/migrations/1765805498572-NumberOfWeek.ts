import { MigrationInterface, QueryRunner } from "typeorm";

export class NumberOfWeek1765805498572 implements MigrationInterface {
	name = "NumberOfWeek1765805498572";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`DROP INDEX "performance"."IDX_plan_monthly_unique"`,
		);
		await queryRunner.query(
			`DROP INDEX "performance"."IDX_plan_quarterly_unique"`,
		);
		await queryRunner.query(`DROP INDEX "performance"."IDX_plan_year_unique"`);
		await queryRunner.query(
			`CREATE UNIQUE INDEX "IDX_plan_monthly_unique" ON "performance"."plans" ("parent_plan_id", "year", "quarter", "month") WHERE "timeframe" = 'monthly'`,
		);
		await queryRunner.query(
			`CREATE UNIQUE INDEX "IDX_plan_quarterly_unique" ON "performance"."plans" ("parent_plan_id", "year", "quarter") WHERE "timeframe" = 'quarterly'`,
		);
		await queryRunner.query(
			`CREATE UNIQUE INDEX "IDX_plan_year_unique" ON "performance"."plans" ("parent_plan_id", "year") WHERE "timeframe" = 'yearly'`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" ADD "number_of_week" integer`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE UNIQUE INDEX "IDX_plan_year_unique" ON "performance"."plans" ("year") WHERE ((timeframe)::text = 'yearly'::text)`,
		);
		await queryRunner.query(
			`CREATE UNIQUE INDEX "IDX_plan_quarterly_unique" ON "performance"."plans" ("quarter", "year") WHERE ((timeframe)::text = 'quarterly'::text)`,
		);
		await queryRunner.query(
			`CREATE UNIQUE INDEX "IDX_plan_monthly_unique" ON "performance"."plans" ("month", "year") WHERE ((timeframe)::text = 'monthly'::text)`,
		);
		await queryRunner.query(`DROP INDEX "performance"."IDX_plan_year_unique"`);
		await queryRunner.query(
			`DROP INDEX "performance"."IDX_plan_quarterly_unique"`,
		);
		await queryRunner.query(
			`DROP INDEX "performance"."IDX_plan_monthly_unique"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" DROP COLUMN "number_of_week"`,
		);
	}
}
