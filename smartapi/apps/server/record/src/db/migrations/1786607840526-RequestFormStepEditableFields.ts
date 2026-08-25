import { MigrationInterface, QueryRunner } from "typeorm";

export class RequestFormStepEditableFields1786607840526
	implements MigrationInterface
{
	name = "RequestFormStepEditableFields1786607840526";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."workflow_step_definitions" ADD COLUMN IF NOT EXISTS "editable_fields" jsonb NOT NULL DEFAULT '[]'`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."workflow_step_definitions" DROP COLUMN IF EXISTS "editable_fields"`,
		);
	}
}
