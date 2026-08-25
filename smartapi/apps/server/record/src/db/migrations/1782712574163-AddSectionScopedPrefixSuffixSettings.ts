import { MigrationInterface, QueryRunner } from "typeorm";

const LETTER_TEMPLATE_ID = "019c4794-ad6f-70f5-b173-7ab578a9abbd";
const STYLE_RESOURCE_TYPE_ID = "019c4794-c53d-711d-8e2a-aec308a644b3";

type SettingSeed = {
	id: string;
	code: string;
	rank: string;
	name: { en: string; am: string };
	description: { en: string; am: string };
	valueId: string;
	value: Record<string, unknown>;
};

const NEW_SETTINGS: SettingSeed[] = [
	{
		id: "019e3001-0016-7001-a001-000000000016",
		code: "letter-for-your-reference-prefix-style",
		rank: "6.4",
		name: {
			en: "For Your Reference Prefix",
			am: "ለእርስዎ ማጣቀሻ ቅድመ-ጽሑፍ",
		},
		description: {
			en: "Prefix block before for-your-reference list",
			am: "ለእርስዎ ማጣቀሻ ዝርዝር ከመደበር ቅድም",
		},
		valueId: "019e3001-b016-7001-a001-000000000016",
		value: { margin: "0", "margin-left": "15px" },
	},
	{
		id: "019e3001-0017-7001-a001-000000000017",
		code: "letter-for-your-reference-suffix-style",
		rank: "6.6",
		name: {
			en: "For Your Reference Suffix",
			am: "ለእርስዎ ማጣቀሻ ተከታይ ጽሑፍ",
		},
		description: {
			en: "Suffix block after for-your-reference list",
			am: "ለእርስዎ ማጣቀሻ ዝርዝር ከኋላ ተከታይ",
		},
		valueId: "019e3001-b017-7001-a001-000000000017",
		value: { margin: "0", "margin-left": "15px" },
	},
	{
		id: "019e3001-0018-7001-a001-000000000018",
		code: "letter-sender-line-style",
		rank: "4.5",
		name: { en: "Sender Line", am: "የላኪ መስመር" },
		description: {
			en: "From/name line styling in the sender block",
			am: "በላኪ ብሎክ ውስጥ የስም መስመር ስታይል",
		},
		valueId: "019e3001-b018-7001-a001-000000000018",
		value: { margin: "0" },
	},
	{
		id: "019e3001-0019-7001-a001-000000000019",
		code: "letter-sender-suffix-style",
		rank: "4.6",
		name: { en: "Sender Suffix", am: "የላኪ ተከታይ ጽሑፍ" },
		description: {
			en: "Suffix block under sender name",
			am: "ከላኪ ስም በታች ተከታይ ጽሑፍ",
		},
		valueId: "019e3001-b019-7001-a001-000000000019",
		value: { margin: "0", "margin-left": "15px" },
	},
];

export class AddSectionScopedPrefixSuffixSettings1782712574163
	implements MigrationInterface
{
	name = "AddSectionScopedPrefixSuffixSettings1782712574163";

	public async up(queryRunner: QueryRunner): Promise<void> {
		for (const row of NEW_SETTINGS) {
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
					row.id,
					LETTER_TEMPLATE_ID,
					STYLE_RESOURCE_TYPE_ID,
					row.code,
					row.rank,
					JSON.stringify(row.name),
					JSON.stringify(row.description),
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
					AND ts."code" = $4
					AND NOT EXISTS (
						SELECT 1
						FROM "record"."template_setting_value" tsv
						WHERE tsv."template_setting_id" = ts."id"
							AND tsv."unit_id" IS NULL
					)
				`,
				[row.valueId, JSON.stringify(row.value), LETTER_TEMPLATE_ID, row.code],
			);
		}

		// Seed FYR prefix/suffix from receiver styles when present (legacy shared styling).
		await queryRunner.query(
			`
			UPDATE "record"."template_setting_value" fyr_val
			SET "value" = recv_val."value"
			FROM "record"."template_setting" fyr_setting
			JOIN "record"."template_setting" recv_setting
				ON recv_setting."code" = CASE
					WHEN fyr_setting."code" = 'letter-for-your-reference-prefix-style'
						THEN 'letter-prefix-style'
					WHEN fyr_setting."code" = 'letter-for-your-reference-suffix-style'
						THEN 'letter-suffix-style'
				END
			JOIN "record"."template_setting_value" recv_val
				ON recv_val."template_setting_id" = recv_setting."id"
				AND recv_val."unit_id" IS NULL
			WHERE fyr_setting."code" IN (
				'letter-for-your-reference-prefix-style',
				'letter-for-your-reference-suffix-style'
			)
			AND fyr_val."template_setting_id" = fyr_setting."id"
			AND fyr_val."unit_id" IS NULL
			AND recv_val."value" IS NOT NULL
			`,
		);

		await queryRunner.query(
			`
			UPDATE "record"."template_setting_value" sender_val
			SET "value" = recv_val."value"
			FROM "record"."template_setting" sender_setting
			JOIN "record"."template_setting" recv_setting
				ON recv_setting."code" = CASE
					WHEN sender_setting."code" = 'letter-sender-suffix-style'
						THEN 'letter-suffix-style'
				END
			JOIN "record"."template_setting_value" recv_val
				ON recv_val."template_setting_id" = recv_setting."id"
				AND recv_val."unit_id" IS NULL
			WHERE sender_setting."code" = 'letter-sender-suffix-style'
			AND sender_val."template_setting_id" = sender_setting."id"
			AND sender_val."unit_id" IS NULL
			AND recv_val."value" IS NOT NULL
			`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		for (const row of NEW_SETTINGS) {
			await queryRunner.query(
				`DELETE FROM "record"."template_setting_value" WHERE "template_setting_id" = $1`,
				[row.id],
			);
			await queryRunner.query(
				`DELETE FROM "record"."template_setting" WHERE "id" = $1`,
				[row.id],
			);
		}
	}
}
