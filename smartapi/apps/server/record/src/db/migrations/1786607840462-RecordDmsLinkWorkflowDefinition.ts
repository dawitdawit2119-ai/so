import { MigrationInterface, QueryRunner } from "typeorm";

/** Stores an optional record-scoped workflow definition for one linked DMS form. */
export class RecordDmsLinkWorkflowDefinition1786607840462
	implements MigrationInterface
{
	name = "RecordDmsLinkWorkflowDefinition1786607840462";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_dms_links" ADD COLUMN IF NOT EXISTS "workflow_definition_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_dms_links" ADD CONSTRAINT "FK_record_dms_links_workflow_definition" FOREIGN KEY ("workflow_definition_id") REFERENCES "record"."workflow_definitions"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_record_dms_links_workflow_definition" ON "record"."record_dms_links" ("workflow_definition_id")`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`DROP INDEX "record"."IDX_record_dms_links_workflow_definition"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_dms_links" DROP CONSTRAINT "FK_record_dms_links_workflow_definition"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_dms_links" DROP COLUMN "workflow_definition_id"`,
		);
	}
}
