import { MigrationInterface, QueryRunner } from "typeorm";

export class RetireWorkflowSteps1786439700623 implements MigrationInterface {
	name = "RetireWorkflowSteps1786439700623";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."workflow_step_definitions" ADD COLUMN IF NOT EXISTS "is_active" boolean NOT NULL DEFAULT true`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."workflow_step_definitions" DROP COLUMN IF EXISTS "is_active"`,
		);
	}
}
