import { MigrationInterface, QueryRunner } from "typeorm";

export class ParallelRequestFormDocumentWorkflows1785931887212
	implements MigrationInterface
{
	name = "ParallelRequestFormDocumentWorkflows1785931887212";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."workflow_step_definitions" ADD "merge_key" character varying`,
		);
		await queryRunner.query(
			`UPDATE "record"."workflow_step_definitions" SET "merge_key" = "key" WHERE "merge_key" IS NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."form_action_signatures" DROP CONSTRAINT "UQ_form_action_signatures_record_doc_step"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."form_action_signatures" DROP CONSTRAINT "FK_form_action_signatures_step"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."form_action_signatures" ALTER COLUMN "workflow_step_definition_id" DROP NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."form_action_signatures" ADD CONSTRAINT "UQ_form_action_signatures_record_doc_step_key" UNIQUE ("record_id", "document_id", "step_key")`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."form_action_signatures" ADD CONSTRAINT "FK_form_action_signatures_step" FOREIGN KEY ("workflow_step_definition_id") REFERENCES "record"."workflow_step_definitions"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`CREATE TABLE "record"."request_form_document_workflows" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "record_id" uuid NOT NULL, "record_dms_link_id" uuid NOT NULL, "document_id" uuid NOT NULL, "source_record_id" uuid, "workflow_definition_id" uuid NOT NULL, "current_step_definition_id" uuid, "current_position_id" uuid NOT NULL, "outgoing_instance_id" uuid, "status" character varying NOT NULL DEFAULT 'waiting', "is_required" boolean NOT NULL DEFAULT true, "completed_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "UQ_request_form_document_workflow_link" UNIQUE ("record_dms_link_id"), CONSTRAINT "PK_request_form_document_workflows" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_request_form_document_workflows_record_status" ON "record"."request_form_document_workflows" ("record_id", "status")`,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_request_form_document_workflows_instance" ON "record"."request_form_document_workflows" ("outgoing_instance_id")`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."request_form_document_workflows" ADD CONSTRAINT "FK_request_form_document_workflows_record" FOREIGN KEY ("record_id") REFERENCES "record"."records"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."request_form_document_workflows" ADD CONSTRAINT "FK_request_form_document_workflows_link" FOREIGN KEY ("record_dms_link_id") REFERENCES "record"."record_dms_links"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."request_form_document_workflows" ADD CONSTRAINT "FK_request_form_document_workflows_source_record" FOREIGN KEY ("source_record_id") REFERENCES "record"."records"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."request_form_document_workflows" ADD CONSTRAINT "FK_request_form_document_workflows_definition" FOREIGN KEY ("workflow_definition_id") REFERENCES "record"."workflow_definitions"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."request_form_document_workflows" ADD CONSTRAINT "FK_request_form_document_workflows_step" FOREIGN KEY ("current_step_definition_id") REFERENCES "record"."workflow_step_definitions"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."request_form_document_workflows" ADD CONSTRAINT "FK_request_form_document_workflows_position" FOREIGN KEY ("current_position_id") REFERENCES "iam"."positions"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."request_form_document_workflows" ADD CONSTRAINT "FK_request_form_document_workflows_instance" FOREIGN KEY ("outgoing_instance_id") REFERENCES "record"."outgoing_instance"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
		);
	}

	public async down(_queryRunner: QueryRunner): Promise<void> {
		// ponytail: irreversible — down() would DELETE form_action_signatures rows with
		// null workflow_step_definition_id, destroying live data. Forward-fix in production;
		// never run migration:revert for this migration without a manual DB backup and plan.
		throw new Error(
			"Migration 1785931887212 (ParallelRequestFormDocumentWorkflows) is irreversible. " +
				"Rolling back would permanently delete form_action_signatures data. " +
				"Restore from backup and forward-fix instead of reverting.",
		);
	}
}
