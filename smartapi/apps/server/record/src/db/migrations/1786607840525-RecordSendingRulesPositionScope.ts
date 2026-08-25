import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordSendingRulesPositionScope1786607840525
	implements MigrationInterface
{
	name = "RecordSendingRulesPositionScope1786607840525";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`DROP INDEX "record"."UQ_record_sending_rules_position_recipient"`,
		);
		await queryRunner.query(
			`DROP INDEX "record"."UQ_record_sending_rules_external_recipient"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_sending_rules" ALTER COLUMN "sender_position_type_id" DROP NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_sending_rules" ADD "sender_position_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_sending_rules" ADD "recipient_position_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_sending_rules" DROP CONSTRAINT "CHK_record_sending_rules_recipient"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_sending_rules" ADD CONSTRAINT "CHK_record_sending_rules_sender_scope" CHECK (("sender_position_type_id" IS NOT NULL) <> ("sender_position_id" IS NOT NULL))`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_sending_rules" ADD CONSTRAINT "CHK_record_sending_rules_recipient" CHECK (("recipient_type" = 'external_organization' AND "recipient_position_type_id" IS NULL AND "recipient_position_id" IS NULL) OR ("recipient_type" = 'position_type' AND (("recipient_position_type_id" IS NOT NULL) <> ("recipient_position_id" IS NOT NULL))))`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_sending_rules" ADD CONSTRAINT "FK_record_sending_rules_sender_position" FOREIGN KEY ("sender_position_id") REFERENCES "iam"."positions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_sending_rules" ADD CONSTRAINT "FK_record_sending_rules_recipient_position" FOREIGN KEY ("recipient_position_id") REFERENCES "iam"."positions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`CREATE UNIQUE INDEX "UQ_record_sending_rules_type_to_type" ON "record"."record_sending_rules" ("unit_id", "sender_position_type_id", "record_type", "recipient_position_type_id") WHERE "sender_position_type_id" IS NOT NULL AND "recipient_position_type_id" IS NOT NULL`,
		);
		await queryRunner.query(
			`CREATE UNIQUE INDEX "UQ_record_sending_rules_type_to_position" ON "record"."record_sending_rules" ("unit_id", "sender_position_type_id", "record_type", "recipient_position_id") WHERE "sender_position_type_id" IS NOT NULL AND "recipient_position_id" IS NOT NULL`,
		);
		await queryRunner.query(
			`CREATE UNIQUE INDEX "UQ_record_sending_rules_position_to_type" ON "record"."record_sending_rules" ("unit_id", "sender_position_id", "record_type", "recipient_position_type_id") WHERE "sender_position_id" IS NOT NULL AND "recipient_position_type_id" IS NOT NULL`,
		);
		await queryRunner.query(
			`CREATE UNIQUE INDEX "UQ_record_sending_rules_position_to_position" ON "record"."record_sending_rules" ("unit_id", "sender_position_id", "record_type", "recipient_position_id") WHERE "sender_position_id" IS NOT NULL AND "recipient_position_id" IS NOT NULL`,
		);
		await queryRunner.query(
			`CREATE UNIQUE INDEX "UQ_record_sending_rules_external_sender_type" ON "record"."record_sending_rules" ("unit_id", "sender_position_type_id", "record_type") WHERE "recipient_type" = 'external_organization' AND "sender_position_type_id" IS NOT NULL`,
		);
		await queryRunner.query(
			`CREATE UNIQUE INDEX "UQ_record_sending_rules_external_sender_position" ON "record"."record_sending_rules" ("unit_id", "sender_position_id", "record_type") WHERE "recipient_type" = 'external_organization' AND "sender_position_id" IS NOT NULL`,
		);
	}

	public async down(_queryRunner: QueryRunner): Promise<void> {
		// ponytail: irreversible — down() first line deletes all position-scoped sending rules,
		// permanently destroying user-configured data. Forward-fix in production;
		// never run migration:revert for this migration without a manual DB backup and plan.
		throw new Error(
			"Migration 1786607840525 (RecordSendingRulesPositionScope) is irreversible. " +
				"Rolling back would permanently delete all position-scoped record_sending_rules. " +
				"Restore from backup and forward-fix instead of reverting.",
		);
	}
}
