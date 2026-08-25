import { MigrationInterface, QueryRunner } from "typeorm";

export class RequestFormWriteActionConfig1786789781521
	implements MigrationInterface
{
	name = "RequestFormWriteActionConfig1786789781521";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."workflow_step_definitions" ADD COLUMN IF NOT EXISTS "write_config" jsonb`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."form_action_signatures" ADD COLUMN IF NOT EXISTS "text_value" text`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."form_action_signatures" DROP COLUMN IF EXISTS "text_value"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."workflow_step_definitions" DROP COLUMN IF EXISTS "write_config"`,
		);
	}
}
