import { MigrationInterface, QueryRunner } from "typeorm";

export class RequestFormStepDocumentAccess1786607840523
	implements MigrationInterface
{
	name = "RequestFormStepDocumentAccess1786607840523";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."workflow_step_definitions" ADD COLUMN IF NOT EXISTS "document_access" character varying NOT NULL DEFAULT 'none'`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" ADD COLUMN IF NOT EXISTS "request_form_record_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" ADD COLUMN IF NOT EXISTS "request_form_step_definition_id" uuid`,
		);
		await queryRunner.query(
			`CREATE INDEX IF NOT EXISTS "IDX_dms_document_collaborators_request_form_record" ON "dms"."document_collaborators" ("request_form_record_id") WHERE "request_form_record_id" IS NOT NULL`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`DROP INDEX IF EXISTS "dms"."IDX_dms_document_collaborators_request_form_record"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" DROP COLUMN IF EXISTS "request_form_step_definition_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" DROP COLUMN IF EXISTS "request_form_record_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."workflow_step_definitions" DROP COLUMN IF EXISTS "document_access"`,
		);
	}
}
