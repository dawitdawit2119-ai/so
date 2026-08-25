import { MigrationInterface, QueryRunner } from "typeorm";

export class PlanYear1765348925186 implements MigrationInterface {
	name = "PlanYear1765348925186";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ALTER COLUMN "plan_for" SET DEFAULT 'position'`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plan_team_members" ADD CONSTRAINT "UQ_ae18612b4ef48a2e1f9d1adc0c4" UNIQUE ("plan_team_id", "employee_position_id")`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD "employee_position_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD CONSTRAINT "FK_f582f39f96451a1de6fa6556a25" FOREIGN KEY ("employee_position_id") REFERENCES "iam"."employee_positions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" RENAME COLUMN "expected_quantity" TO "quantity"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" DROP CONSTRAINT "FK_32a4426d00ed98aa86e7d57116c"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" ALTER COLUMN "queue_id" DROP NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" ADD CONSTRAINT "FK_32a4426d00ed98aa86e7d57116c" FOREIGN KEY ("queue_id") REFERENCES "performance"."queues"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`CREATE UNIQUE INDEX "IDX_plan_monthly_unique" ON "performance"."plans" ("year", "month") WHERE "timeframe" = 'monthly'`,
		);
		await queryRunner.query(
			`CREATE UNIQUE INDEX "IDX_plan_quarterly_unique" ON "performance"."plans" ("year", "quarter") WHERE "timeframe" = 'quarterly'`,
		);
		await queryRunner.query(
			`CREATE UNIQUE INDEX "IDX_plan_year_unique" ON "performance"."plans" ("year") WHERE "timeframe" = 'yearly'`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."plan_team_members" DROP CONSTRAINT "UQ_ae18612b4ef48a2e1f9d1adc0c4"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ALTER COLUMN "plan_for" SET DEFAULT 'self'`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP CONSTRAINT "FK_f582f39f96451a1de6fa6556a25"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP COLUMN "employee_position_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" DROP CONSTRAINT "FK_32a4426d00ed98aa86e7d57116c"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" ALTER COLUMN "queue_id" SET NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" ADD CONSTRAINT "FK_32a4426d00ed98aa86e7d57116c" FOREIGN KEY ("queue_id") REFERENCES "performance"."queues"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" RENAME COLUMN "quantity" TO "expected_quantity"`,
		);
		await queryRunner.query(`DROP INDEX "performance"."IDX_plan_year_unique"`);
		await queryRunner.query(
			`DROP INDEX "performance"."IDX_plan_quarterly_unique"`,
		);
		await queryRunner.query(
			`DROP INDEX "performance"."IDX_plan_monthly_unique"`,
		);
	}
}
