import { MigrationInterface, QueryRunner } from "typeorm";

const LETTER_TEMPLATE_ID = "019c4794-ad6f-70f5-b173-7ab578a9abbd";
const STYLE_RESOURCE_TYPE_ID = "019c4794-c53d-711d-8e2a-aec308a644b3";
const SETTING_ID = "019e3001-0015-7001-a001-000000000015";
const VALUE_ID = "019e3001-b015-7001-a001-000000000015";

const DEFAULT_LAYOUT_CONFIG = {
	sectionOrder: [
		"reference",
		"receivers",
		"sender",
		"subject",
		"body",
		"closing",
		"cc",
		"forYourReference",
	],
	signatures: { widthPt: 96, heightPx: 50, gapPx: 20, align: "auto" },
	seal: { widthPx: 140, heightPx: 140 },
	stamp: { widthPt: 96, heightPx: 50, placement: "below-last-signature" },
	sender: { align: "auto", assetOrder: ["signature", "stamp"] },
	closingAssetOrder: ["signatures", "seal"],
};

export class AddLetterLayoutConfigSetting1782712573895
	implements MigrationInterface
{
	name = "AddLetterLayoutConfigSetting1782712573895";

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
				"letter-layout-config",
				"1.0",
				JSON.stringify({
					en: "Letter Layout",
					am: "የደብዳቤ አቀማመጥ",
				}),
				JSON.stringify({
					en: "Section order and signature/seal/stamp dimensions",
					am: "የክፍል ቅደም ተከተል እና የፊርማ/ማህተም መጠኖች",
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
				AND ts."code" = 'letter-layout-config'
				AND NOT EXISTS (
					SELECT 1
					FROM "record"."template_setting_value" tsv
					WHERE tsv."template_setting_id" = ts."id"
						AND tsv."unit_id" IS NULL
				)
			`,
			[VALUE_ID, JSON.stringify(DEFAULT_LAYOUT_CONFIG), LETTER_TEMPLATE_ID],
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
