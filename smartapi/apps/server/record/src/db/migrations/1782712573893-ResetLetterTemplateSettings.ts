import { MigrationInterface, QueryRunner } from "typeorm";

const LETTER_TEMPLATE_ID = "019c4794-ad6f-70f5-b173-7ab578a9abbd";

/**
 * Wipes all letter template_setting rows (and values/history/snapshots).
 * Canonical settings are recreated by the record seeder.
 */
export class ResetLetterTemplateSettings1782712573893
	implements MigrationInterface
{
	name = "ResetLetterTemplateSettings1782712573893";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`
			DELETE FROM "record"."template_setting_value_history"
			WHERE "template_setting_id" IN (
				SELECT "id" FROM "record"."template_setting"
				WHERE "template_id" = $1
			)
			`,
			[LETTER_TEMPLATE_ID],
		);

		await queryRunner.query(
			`
			DELETE FROM "record"."template_setting_value"
			WHERE "template_setting_id" IN (
				SELECT "id" FROM "record"."template_setting"
				WHERE "template_id" = $1
			)
			`,
			[LETTER_TEMPLATE_ID],
		);

		await queryRunner.query(
			`DELETE FROM "record"."template_setting" WHERE "template_id" = $1`,
			[LETTER_TEMPLATE_ID],
		);

		await queryRunner.query(
			`DELETE FROM "record"."template_config_snapshot" WHERE "template_id" = $1`,
			[LETTER_TEMPLATE_ID],
		);
	}

	public async down(_queryRunner: QueryRunner): Promise<void> {
		// Data-only reset; re-run seeder to restore canonical settings.
	}
}
