import { EntityManager } from "typeorm";
import { CANONICAL_LETTER_TEMPLATE_SETTINGS } from "src/module/template/utils/canonical-letter-template-settings";
import { TemplateKey, templateSeed } from "./template.seed";
import { withSavepoint } from "./seed-utils";

export const templateSettingValueSeed =
	CANONICAL_LETTER_TEMPLATE_SETTINGS.filter(
		(row) => row.defaultValue != null && row.defaultValueId != null,
	).map((row) => ({
		id: row.defaultValueId!,
		templateSettingId: row.id,
		code: row.code,
		value: row.defaultValue!,
	}));

/**
 * Idempotent global-default value upsert.
 * Resolves template_setting by (template_id, code) so rotated setting UUIDs
 * still attach to the live row. Never touches unit overrides.
 * Handles both PK and partial unique UQ_template_setting_value_global_default.
 */
export const templateSettingValueSeedData = async (em: EntityManager) => {
	const letterTemplateId = templateSeed.find(
		(t) => t.code === TemplateKey.LETTER,
	)?.id;
	if (!letterTemplateId) return;

	for (const row of templateSettingValueSeed) {
		const settings: Array<{ id: string }> = await em.query(
			`
			SELECT "id"
			FROM "record"."template_setting"
			WHERE "template_id" = $1 AND "code" = $2
			LIMIT 1
			`,
			[letterTemplateId, row.code],
		);
		const settingId = settings[0]?.id;
		if (!settingId) continue;

		const existing: Array<{ id: string }> = await em.query(
			`
			SELECT "id"
			FROM "record"."template_setting_value"
			WHERE "template_setting_id" = $1 AND "unit_id" IS NULL
			LIMIT 1
			`,
			[settingId],
		);

		if (existing[0]?.id) {
			await em.query(
				`
				UPDATE "record"."template_setting_value"
				SET "value" = $1::jsonb, "updated_at" = now()
				WHERE "id" = $2
				`,
				[JSON.stringify(row.value), existing[0].id],
			);
			continue;
		}

		await withSavepoint(
			em,
			`template_setting_value_${row.code}`,
			async () => {
				// Insert only when no global default exists (avoids partial-unique 23505).
				// ON CONFLICT(id) covers rotated value UUIDs colliding on PK.
				await em.query(
					`
					INSERT INTO "record"."template_setting_value" (
						"id",
						"template_setting_id",
						"value"
					)
					SELECT $1, $2, $3::jsonb
					WHERE NOT EXISTS (
						SELECT 1
						FROM "record"."template_setting_value" tsv
						WHERE tsv."template_setting_id" = $2
							AND tsv."unit_id" IS NULL
					)
					ON CONFLICT ("id") DO UPDATE SET
						"template_setting_id" = EXCLUDED."template_setting_id",
						"value" = EXCLUDED."value",
						"updated_at" = now()
					`,
					[row.id, settingId, JSON.stringify(row.value)],
				);
			},
			async () => {
				await em.query(
					`
					UPDATE "record"."template_setting_value"
					SET "value" = $1::jsonb, "updated_at" = now()
					WHERE "template_setting_id" = $2 AND "unit_id" IS NULL
					`,
					[JSON.stringify(row.value), settingId],
				);
			},
		);
	}
};
