import { MigrationInterface, QueryRunner } from "typeorm";

export class RequestFormWorkflowUnitConfig1783410832584
	implements MigrationInterface
{
	name = "RequestFormWorkflowUnitConfig1783410832584";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD COLUMN IF NOT EXISTS "can_use_request_form_workflow" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN IF EXISTS "can_use_request_form_workflow"`,
		);
	}
}
