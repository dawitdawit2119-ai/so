import { MigrationInterface, QueryRunner } from "typeorm";

export class RemoveTenant1763582146554 implements MigrationInterface {
	name = "RemoveTenant1763582146554";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."working_days" DROP COLUMN "tenant_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."feedbacks" DROP COLUMN "tenant_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" DROP COLUMN "tenant_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" DROP COLUMN "tenant_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."service_categories" DROP COLUMN "tenant_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."services" DROP COLUMN "tenant_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."position_services" DROP COLUMN "tenant_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP COLUMN "tenant_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" DROP COLUMN "tenant_id"`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" ADD "tenant_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD "tenant_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."position_services" ADD "tenant_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."services" ADD "tenant_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."service_categories" ADD "tenant_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" ADD "tenant_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" ADD "tenant_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."feedbacks" ADD "tenant_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."working_days" ADD "tenant_id" uuid NOT NULL`,
		);
	}
}
