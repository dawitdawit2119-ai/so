import { MigrationInterface, QueryRunner } from "typeorm";

export class WorkflowDefinitionSubmissionModeUniqueness1786087083465
	implements MigrationInterface
{
	name = "WorkflowDefinitionSubmissionModeUniquenessMigration1786087083465";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`DROP INDEX IF EXISTS "record"."UQ_workflow_definitions_unit_request_type_global"`,
		);
		await queryRunner.query(
			`CREATE UNIQUE INDEX "UQ_workflow_definitions_unit_type_submission_mode_global" ON "record"."workflow_definitions" ("unit_id", "request_type_key", "submission_mode") WHERE "record_id" IS NULL`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`DROP INDEX IF EXISTS "record"."UQ_workflow_definitions_unit_type_submission_mode_global"`,
		);
		await queryRunner.query(
			`CREATE UNIQUE INDEX "UQ_workflow_definitions_unit_request_type_global" ON "record"."workflow_definitions" ("unit_id", "request_type_key") WHERE "record_id" IS NULL`,
		);
	}
}
