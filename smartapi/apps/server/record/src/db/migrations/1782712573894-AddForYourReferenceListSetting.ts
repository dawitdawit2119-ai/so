import { MigrationInterface, QueryRunner } from "typeorm";

const LETTER_TEMPLATE_ID = "019c4794-ad6f-70f5-b173-7ab578a9abbd";
const STYLE_RESOURCE_TYPE_ID = "019c4794-c53d-711d-8e2a-aec308a644b3";
const SETTING_ID = "019e3001-0014-7001-a001-000000000014";
const VALUE_ID = "019e3001-b014-7001-a001-000000000014";

export class AddForYourReferenceListSetting1782712573894
	implements MigrationInterface
{
	name = "AddForYourReferenceListSetting1782712573894";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`
			INSERT INTO "record"."template_setting" (
				"id", "template_id", "resource_type_id", "code", "rank", "name", "description"
			)
			SELECT $1, $2, $3, $4, $5, $6::jsonb, $7::jsonb
			WHERE EXISTS (
				SELECT 1 FROM "record"."template" WHERE "id" = $2
			)
			ON CONFLICT ("template_id", "code") DO NOTHING
			`,
			[
				SETTING_ID,
				LETTER_TEMPLATE_ID,
				STYLE_RESOURCE_TYPE_ID,
				"letter-for-your-reference-list-style",
				"6.5",
				JSON.stringify({
					en: "For Your Reference List",
					am: "ለእርስዎ ማጣቀሻ ዝርዝር",
				}),
				JSON.stringify({
					en: "For-your-reference list container (bullets, indent) and each line",
					am: "ለእርስዎ ማጣቀሻ ዝርዝር ቡሉት እና መስመር ስታይል",
				}),
			],
		);

		await queryRunner.query(
			`
			INSERT INTO "record"."template_setting_value" (
				"id", "template_setting_id", "value"
			)
			SELECT $1, ts."id", $2::jsonb
			FROM "record"."template_setting" ts
			WHERE ts."template_id" = $3
				AND ts."code" = 'letter-for-your-reference-list-style'
				AND NOT EXISTS (
					SELECT 1
					FROM "record"."template_setting_value" tsv
					WHERE tsv."template_setting_id" = ts."id"
						AND tsv."unit_id" IS NULL
				)
			`,
			[
				VALUE_ID,
				JSON.stringify({
					margin: "0",
					"margin-left": "20px",
					"list-style-type": "disc",
					"list-style-position": "inside",
					padding: "0",
				}),
				LETTER_TEMPLATE_ID,
			],
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`DELETE FROM "record"."template_setting_value" WHERE "template_setting_id" = $1`,
			[SETTING_ID],
		);
		await queryRunner.query(
			`DELETE FROM "record"."template_setting" WHERE "id" = $1`,
			[SETTING_ID],
		);
	}
}
