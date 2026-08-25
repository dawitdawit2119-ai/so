import { MigrationInterface, QueryRunner } from "typeorm";

export class Execution1764936491257 implements MigrationInterface {
	name = "Execution1764936491257";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" DROP CONSTRAINT "UQ_66f31e33a2b8d1eff1de61b0795"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD "current_weight" numeric DEFAULT '0'`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" ADD "employee_position_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" ADD "amharic_start_date" character varying`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" ADD "amharic_end_date" character varying`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" ADD "called_at" TIMESTAMP WITH TIME ZONE`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" ADD "amharic_called_at" character varying`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" ADD "started_at" TIMESTAMP WITH TIME ZONE`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" ADD "amharic_started_at" character varying`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" ADD "stopped_at" TIMESTAMP WITH TIME ZONE`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" ADD "amharic_stopped_at" character varying`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" ADD "ended_at" TIMESTAMP WITH TIME ZONE`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" ADD "amharic_ended_at" character varying`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" ADD "current_quantity" numeric NOT NULL DEFAULT '0'`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" ALTER COLUMN "status" SET DEFAULT 'CALLED'`,
		);
		await queryRunner.query(
			`CREATE UNIQUE INDEX "IDX_employee_plan_yearly_unique" ON "performance"."employee_plans" ("employee_position_id", "service_id", "plan_id", "year") WHERE "timeframe" = 'yearly'`,
		);
		await queryRunner.query(
			`CREATE UNIQUE INDEX "IDX_employee_plan_monthly_unique" ON "performance"."employee_plans" ("employee_position_id", "service_id", "plan_id", "year", "month") WHERE "timeframe" = 'monthly'`,
		);
		await queryRunner.query(
			`CREATE UNIQUE INDEX "IDX_employee_plan_weekly_unique" ON "performance"."employee_plans" ("employee_position_id", "service_id", "plan_id", "year", "month", "week") WHERE "timeframe" = 'weekly'`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" ADD CONSTRAINT "FK_7e4571498c80d6288e63063e2d3" FOREIGN KEY ("employee_position_id") REFERENCES "iam"."employee_positions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" DROP CONSTRAINT "FK_7e4571498c80d6288e63063e2d3"`,
		);
		await queryRunner.query(
			`DROP INDEX "performance"."IDX_employee_plan_weekly_unique"`,
		);
		await queryRunner.query(
			`DROP INDEX "performance"."IDX_employee_plan_monthly_unique"`,
		);
		await queryRunner.query(
			`DROP INDEX "performance"."IDX_employee_plan_yearly_unique"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" ALTER COLUMN "status" SET DEFAULT 'STARTED'`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" DROP COLUMN "current_quantity"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" DROP COLUMN "amharic_ended_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" DROP COLUMN "ended_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" DROP COLUMN "amharic_stopped_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" DROP COLUMN "stopped_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" DROP COLUMN "amharic_started_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" DROP COLUMN "started_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" DROP COLUMN "amharic_called_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" DROP COLUMN "called_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" DROP COLUMN "amharic_end_date"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" DROP COLUMN "amharic_start_date"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" DROP COLUMN "employee_position_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP COLUMN "current_weight"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" ADD CONSTRAINT "UQ_66f31e33a2b8d1eff1de61b0795" UNIQUE ("employee_position_id", "plan_id", "service_id", "timeframe", "year", "week", "parent_employee_plan_id", "month")`,
		);
	}
}
