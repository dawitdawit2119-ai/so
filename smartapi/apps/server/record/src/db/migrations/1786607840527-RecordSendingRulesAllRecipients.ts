import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordSendingRulesAllRecipients1786607840527
	implements MigrationInterface
{
	name = "RecordSendingRulesAllRecipients1786607840527";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_sending_rules" DROP CONSTRAINT "CHK_record_sending_rules_recipient"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_sending_rules" DROP CONSTRAINT "CHK_record_sending_rules_recipient_type"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_sending_rules" ADD CONSTRAINT "CHK_record_sending_rules_recipient_type" CHECK ("recipient_type" IN ('all', 'position_type', 'external_organization'))`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_sending_rules" ADD CONSTRAINT "CHK_record_sending_rules_recipient" CHECK (("recipient_type" IN ('all', 'external_organization') AND "recipient_position_type_id" IS NULL AND "recipient_position_id" IS NULL) OR ("recipient_type" = 'position_type' AND (("recipient_position_type_id" IS NOT NULL) <> ("recipient_position_id" IS NOT NULL))))`,
		);
		await queryRunner.query(
			`CREATE UNIQUE INDEX "UQ_record_sending_rules_all_sender_type" ON "record"."record_sending_rules" ("unit_id", "sender_position_type_id", "record_type") WHERE "recipient_type" = 'all' AND "sender_position_type_id" IS NOT NULL`,
		);
		await queryRunner.query(
			`CREATE UNIQUE INDEX "UQ_record_sending_rules_all_sender_position" ON "record"."record_sending_rules" ("unit_id", "sender_position_id", "record_type") WHERE "recipient_type" = 'all' AND "sender_position_id" IS NOT NULL`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`DROP INDEX "record"."UQ_record_sending_rules_all_sender_position"`,
		);
		await queryRunner.query(
			`DROP INDEX "record"."UQ_record_sending_rules_all_sender_type"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_sending_rules" DROP CONSTRAINT "CHK_record_sending_rules_recipient"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_sending_rules" DROP CONSTRAINT "CHK_record_sending_rules_recipient_type"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_sending_rules" ADD CONSTRAINT "CHK_record_sending_rules_recipient_type" CHECK ("recipient_type" IN ('position_type', 'external_organization'))`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_sending_rules" ADD CONSTRAINT "CHK_record_sending_rules_recipient" CHECK (("recipient_type" = 'external_organization' AND "recipient_position_type_id" IS NULL AND "recipient_position_id" IS NULL) OR ("recipient_type" = 'position_type' AND (("recipient_position_type_id" IS NOT NULL) <> ("recipient_position_id" IS NOT NULL))))`,
		);
	}
}
