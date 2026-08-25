import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordSendingRules1786607840524 implements MigrationInterface {
	name = "RecordSendingRules1786607840524";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "record"."record_sending_rules" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "unit_id" uuid NOT NULL, "sender_position_type_id" uuid NOT NULL, "record_type" character varying NOT NULL, "recipient_type" character varying NOT NULL, "recipient_position_type_id" uuid, CONSTRAINT "PK_record_sending_rules" PRIMARY KEY ("id"), CONSTRAINT "CHK_record_sending_rules_recipient" CHECK (("recipient_type" = 'external_organization' AND "recipient_position_type_id" IS NULL) OR ("recipient_type" = 'position_type' AND "recipient_position_type_id" IS NOT NULL)), CONSTRAINT "CHK_record_sending_rules_record_type" CHECK ("record_type" IN ('external', 'internal', 'internal_memo', 'direct')), CONSTRAINT "CHK_record_sending_rules_recipient_type" CHECK ("recipient_type" IN ('position_type', 'external_organization')))`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_sending_rules" ADD CONSTRAINT "FK_record_sending_rules_unit" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_sending_rules" ADD CONSTRAINT "FK_record_sending_rules_sender_type" FOREIGN KEY ("sender_position_type_id") REFERENCES "iam"."position_types"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_sending_rules" ADD CONSTRAINT "FK_record_sending_rules_recipient_type" FOREIGN KEY ("recipient_position_type_id") REFERENCES "iam"."position_types"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`CREATE UNIQUE INDEX "UQ_record_sending_rules_position_recipient" ON "record"."record_sending_rules" ("unit_id", "sender_position_type_id", "record_type", "recipient_position_type_id") WHERE "recipient_position_type_id" IS NOT NULL`,
		);
		await queryRunner.query(
			`CREATE UNIQUE INDEX "UQ_record_sending_rules_external_recipient" ON "record"."record_sending_rules" ("unit_id", "sender_position_type_id", "record_type") WHERE "recipient_type" = 'external_organization'`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`DROP TABLE "record"."record_sending_rules"`);
	}
}
