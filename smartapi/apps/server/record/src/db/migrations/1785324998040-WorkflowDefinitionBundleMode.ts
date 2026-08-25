import { MigrationInterface, QueryRunner } from "typeorm";

export class WorkflowDefinitionBundleMode1785324998040
	implements MigrationInterface
{
	name = "WorkflowDefinitionBundleMode1785324998040";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."workflow_definitions" ADD "bundle_mode" character varying NOT NULL DEFAULT 'none'`,
		);
		await queryRunner.query(
			`UPDATE "record"."workflow_definitions" SET "bundle_mode" = 'letter_with_forms' WHERE "request_type_key" = 'memo'`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."workflow_definitions" DROP COLUMN "bundle_mode"`,
		);
	}
}
