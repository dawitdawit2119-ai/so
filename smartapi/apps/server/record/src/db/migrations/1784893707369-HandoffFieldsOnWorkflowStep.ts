import { MigrationInterface, QueryRunner } from "typeorm";

export class HandoffFieldsOnWorkflowStep1784893707369
	implements MigrationInterface
{
	name = "HandoffFieldsOnWorkflowStep1784893707369";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."workflow_step_definitions" ADD "summary_target_request_type_key" character varying`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."workflow_step_definitions" DROP COLUMN "summary_target_request_type_key"`,
		);
	}
}
