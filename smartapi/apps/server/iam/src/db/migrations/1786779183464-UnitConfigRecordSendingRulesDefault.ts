import { MigrationInterface, QueryRunner } from "typeorm";

export class UnitConfigRecordSendingRulesDefault1786779183464
	implements MigrationInterface
{
	name = "UnitConfigRecordSendingRulesDefault1786779183464";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "record_sending_rules_allow_by_default" boolean NOT NULL DEFAULT true`,
		);
		// Existing rows mean "allowed" today, so preserve their behaviour. The
		// Record service may migrate after IAM, so only inspect its table if it
		// already exists.
		await queryRunner.query(
			`DO $$ BEGIN
				IF to_regclass('record.record_sending_rules') IS NOT NULL THEN
					UPDATE "iam"."unit_configurations" configuration
					SET "record_sending_rules_allow_by_default" = false
					WHERE EXISTS (
						SELECT 1 FROM "record"."record_sending_rules" rule
						WHERE rule."unit_id" = configuration."unit_id"
					);
				END IF;
			END $$`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "record_sending_rules_allow_by_default"`,
		);
	}
}
