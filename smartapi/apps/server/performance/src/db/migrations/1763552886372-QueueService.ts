import { MigrationInterface, QueryRunner } from "typeorm";

export class QueueService1763552886372 implements MigrationInterface {
	name = "QueueService1763552886372";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" ADD "expected_quantity" numeric NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" ADD "plan_type" character varying NOT NULL DEFAULT 'number'`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD "parent_plan_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD "created_by_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD "service_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD "expected_quantity" numeric NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD "plan_type" character varying NOT NULL DEFAULT 'number'`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" ADD "expected_quantity" numeric NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" ADD "plan_type" character varying NOT NULL DEFAULT 'number'`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."services" DROP CONSTRAINT "FK_14851b54bbbbe691aa4c8184b32"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."services" ALTER COLUMN "service_category_id" DROP NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD CONSTRAINT "FK_d753c9d91b66b123f7178be4a6b" FOREIGN KEY ("parent_plan_id") REFERENCES "performance"."plans"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD CONSTRAINT "FK_fec31105252dbfca71d5ba6e1e9" FOREIGN KEY ("created_by_id") REFERENCES "iam"."employee_positions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD CONSTRAINT "FK_8f2964f3a914566e2abac2c3f74" FOREIGN KEY ("service_id") REFERENCES "performance"."services"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."services" ADD CONSTRAINT "FK_14851b54bbbbe691aa4c8184b32" FOREIGN KEY ("service_category_id") REFERENCES "performance"."service_categories"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."services" DROP CONSTRAINT "FK_14851b54bbbbe691aa4c8184b32"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP CONSTRAINT "FK_8f2964f3a914566e2abac2c3f74"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP CONSTRAINT "FK_fec31105252dbfca71d5ba6e1e9"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP CONSTRAINT "FK_d753c9d91b66b123f7178be4a6b"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."services" ALTER COLUMN "service_category_id" SET NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."services" ADD CONSTRAINT "FK_14851b54bbbbe691aa4c8184b32" FOREIGN KEY ("service_category_id") REFERENCES "performance"."service_categories"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" DROP COLUMN "plan_type"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" DROP COLUMN "expected_quantity"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP COLUMN "plan_type"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP COLUMN "expected_quantity"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP COLUMN "service_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP COLUMN "created_by_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP COLUMN "parent_plan_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" DROP COLUMN "plan_type"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" DROP COLUMN "expected_quantity"`,
		);
	}
}
