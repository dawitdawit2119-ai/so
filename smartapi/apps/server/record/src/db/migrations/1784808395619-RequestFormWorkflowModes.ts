import { MigrationInterface, QueryRunner } from "typeorm";

export class RequestFormWorkflowModes1784808395619
	implements MigrationInterface
{
	name = "RequestFormWorkflowModes1784808395619";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."workflow_definitions" ADD "submission_mode" character varying NOT NULL DEFAULT 'with_letter'`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."workflow_definitions" ADD "completion_mode" character varying NOT NULL DEFAULT 'send_to_ro'`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."workflow_definitions" ADD "summary_target_request_type_key" character varying`,
		);

		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "request_form_handoff_at" TIMESTAMP WITH TIME ZONE`,
		);

		await queryRunner.query(
			`CREATE TABLE "record"."request_form_summary_source_links" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "summary_record_id" uuid NOT NULL, "source_record_id" uuid NOT NULL, "source_dms_link_id" uuid, CONSTRAINT "UQ_request_form_summary_source_links_source" UNIQUE ("source_record_id"), CONSTRAINT "PK_request_form_summary_source_links" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."request_form_summary_source_links" ADD CONSTRAINT "FK_request_form_summary_source_links_summary" FOREIGN KEY ("summary_record_id") REFERENCES "record"."records"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."request_form_summary_source_links" ADD CONSTRAINT "FK_request_form_summary_source_links_source" FOREIGN KEY ("source_record_id") REFERENCES "record"."records"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."request_form_summary_source_links" DROP CONSTRAINT "FK_request_form_summary_source_links_source"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."request_form_summary_source_links" DROP CONSTRAINT "FK_request_form_summary_source_links_summary"`,
		);
		await queryRunner.query(
			`DROP TABLE "record"."request_form_summary_source_links"`,
		);

		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "request_form_handoff_at"`,
		);

		await queryRunner.query(
			`ALTER TABLE "record"."workflow_definitions" DROP COLUMN "summary_target_request_type_key"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."workflow_definitions" DROP COLUMN "completion_mode"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."workflow_definitions" DROP COLUMN "submission_mode"`,
		);
	}
}
