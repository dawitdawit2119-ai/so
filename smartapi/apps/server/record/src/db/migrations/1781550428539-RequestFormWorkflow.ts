import { MigrationInterface, QueryRunner } from "typeorm";

export class RequestFormWorkflow1781550428539 implements MigrationInterface {
	name = "RequestFormWorkflow1781550428539";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "record"."workflow_definitions" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "unit_id" uuid NOT NULL, "request_type_key" character varying NOT NULL, "name" jsonb NOT NULL, "description" jsonb, "is_active" boolean NOT NULL DEFAULT true, CONSTRAINT "UQ_workflow_definitions_unit_request_type" UNIQUE ("unit_id", "request_type_key"), CONSTRAINT "PK_workflow_definitions" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."workflow_definitions" ADD CONSTRAINT "FK_workflow_definitions_unit" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);

		await queryRunner.query(
			`CREATE TABLE "record"."workflow_step_definitions" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "workflow_definition_id" uuid NOT NULL, "step_order" integer NOT NULL, "key" character varying NOT NULL, "name" jsonb NOT NULL, "position_type_key" character varying NOT NULL, "action" character varying NOT NULL, "signature_slot" character varying, "send_back_target_step_key" character varying, CONSTRAINT "UQ_workflow_step_definitions_order" UNIQUE ("workflow_definition_id", "step_order"), CONSTRAINT "UQ_workflow_step_definitions_key" UNIQUE ("workflow_definition_id", "key"), CONSTRAINT "PK_workflow_step_definitions" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."workflow_step_definitions" ADD CONSTRAINT "FK_workflow_step_definitions_definition" FOREIGN KEY ("workflow_definition_id") REFERENCES "record"."workflow_definitions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);

		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "workflow_kind" character varying NOT NULL DEFAULT 'standard'`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "request_type_key" character varying`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "workflow_definition_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD CONSTRAINT "FK_records_workflow_definition" FOREIGN KEY ("workflow_definition_id") REFERENCES "record"."workflow_definitions"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
		);

		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" ADD "current_step_definition_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" ADD CONSTRAINT "FK_outgoing_instance_step_definition" FOREIGN KEY ("current_step_definition_id") REFERENCES "record"."workflow_step_definitions"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
		);

		await queryRunner.query(
			`CREATE TABLE "record"."record_dms_links" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "record_id" uuid NOT NULL, "document_id" uuid NOT NULL, "document_version_id" uuid, "role" character varying NOT NULL, "is_primary" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_record_dms_links" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_dms_links" ADD CONSTRAINT "FK_record_dms_links_record" FOREIGN KEY ("record_id") REFERENCES "record"."records"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);

		await queryRunner.query(
			`CREATE TABLE "record"."form_signature_stamps" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "record_id" uuid NOT NULL, "document_id" uuid NOT NULL, "document_version_id" uuid, "slot" character varying NOT NULL, "name" jsonb NOT NULL, "signature_file_info" jsonb NOT NULL, "employee_position_id" uuid, "outgoing_instance_id" uuid, "workflow_step_definition_id" uuid, CONSTRAINT "UQ_form_signature_stamps_record_doc_slot" UNIQUE ("record_id", "document_id", "slot"), CONSTRAINT "PK_form_signature_stamps" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."form_signature_stamps" ADD CONSTRAINT "FK_form_signature_stamps_record" FOREIGN KEY ("record_id") REFERENCES "record"."records"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."form_signature_stamps" ADD CONSTRAINT "FK_form_signature_stamps_employee_position" FOREIGN KEY ("employee_position_id") REFERENCES "iam"."employee_positions"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."form_signature_stamps" ADD CONSTRAINT "FK_form_signature_stamps_outgoing_instance" FOREIGN KEY ("outgoing_instance_id") REFERENCES "record"."outgoing_instance"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."form_signature_stamps" ADD CONSTRAINT "FK_form_signature_stamps_step_definition" FOREIGN KEY ("workflow_step_definition_id") REFERENCES "record"."workflow_step_definitions"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."form_signature_stamps" DROP CONSTRAINT "FK_form_signature_stamps_step_definition"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."form_signature_stamps" DROP CONSTRAINT "FK_form_signature_stamps_outgoing_instance"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."form_signature_stamps" DROP CONSTRAINT "FK_form_signature_stamps_employee_position"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."form_signature_stamps" DROP CONSTRAINT "FK_form_signature_stamps_record"`,
		);
		await queryRunner.query(`DROP TABLE "record"."form_signature_stamps"`);

		await queryRunner.query(
			`ALTER TABLE "record"."record_dms_links" DROP CONSTRAINT "FK_record_dms_links_record"`,
		);
		await queryRunner.query(`DROP TABLE "record"."record_dms_links"`);

		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" DROP CONSTRAINT "FK_outgoing_instance_step_definition"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" DROP COLUMN "current_step_definition_id"`,
		);

		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP CONSTRAINT "FK_records_workflow_definition"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "workflow_definition_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "request_type_key"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "workflow_kind"`,
		);

		await queryRunner.query(
			`ALTER TABLE "record"."workflow_step_definitions" DROP CONSTRAINT "FK_workflow_step_definitions_definition"`,
		);
		await queryRunner.query(`DROP TABLE "record"."workflow_step_definitions"`);
		await queryRunner.query(
			`ALTER TABLE "record"."workflow_definitions" DROP CONSTRAINT "FK_workflow_definitions_unit"`,
		);
		await queryRunner.query(`DROP TABLE "record"."workflow_definitions"`);
	}
}
