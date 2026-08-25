import { MigrationInterface, QueryRunner } from "typeorm";

export class ConfigurableWorkflowSign1785917820732
	implements MigrationInterface
{
	name = "ConfigurableWorkflowSign1785917820732";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."workflow_step_definitions" ADD "sign_config" jsonb`,
		);
		await queryRunner.query(
			`CREATE TABLE "record"."form_action_signatures" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "record_id" uuid NOT NULL, "document_id" uuid NOT NULL, "document_version_id" uuid, "workflow_step_definition_id" uuid NOT NULL, "step_key" character varying NOT NULL, "placeholder" character varying NOT NULL, "components" jsonb NOT NULL, "alignment" character varying NOT NULL, "label" jsonb NOT NULL, "name" jsonb, "signature_file_info" jsonb, "teeter_file_info" jsonb, "employee_position_id" uuid, "outgoing_instance_id" uuid, CONSTRAINT "UQ_form_action_signatures_record_doc_step" UNIQUE ("record_id", "document_id", "workflow_step_definition_id"), CONSTRAINT "PK_form_action_signatures" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."form_action_signatures" ADD CONSTRAINT "FK_form_action_signatures_record" FOREIGN KEY ("record_id") REFERENCES "record"."records"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."form_action_signatures" ADD CONSTRAINT "FK_form_action_signatures_step" FOREIGN KEY ("workflow_step_definition_id") REFERENCES "record"."workflow_step_definitions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."form_action_signatures" ADD CONSTRAINT "FK_form_action_signatures_position" FOREIGN KEY ("employee_position_id") REFERENCES "iam"."employee_positions"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."form_action_signatures" ADD CONSTRAINT "FK_form_action_signatures_instance" FOREIGN KEY ("outgoing_instance_id") REFERENCES "record"."outgoing_instance"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."form_action_signatures" DROP CONSTRAINT "FK_form_action_signatures_instance"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."form_action_signatures" DROP CONSTRAINT "FK_form_action_signatures_position"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."form_action_signatures" DROP CONSTRAINT "FK_form_action_signatures_step"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."form_action_signatures" DROP CONSTRAINT "FK_form_action_signatures_record"`,
		);
		await queryRunner.query(`DROP TABLE "record"."form_action_signatures"`);
		await queryRunner.query(
			`ALTER TABLE "record"."workflow_step_definitions" DROP COLUMN "sign_config"`,
		);
	}
}
