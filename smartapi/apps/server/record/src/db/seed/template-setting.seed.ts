import { TemplateKey, templateSeed } from "./template.seed";
import { ResourceTypeKey, resourceTypeSeed } from "./resource-type.seed";
import { EntityManager } from "typeorm";
import { TemplateSettingKey } from "src/module/template/utils/template-setting-keys";
import { CANONICAL_LETTER_TEMPLATE_SETTINGS } from "src/module/template/utils/canonical-letter-template-settings";
import { withSavepoint } from "./seed-utils";

export { TemplateSettingKey } from "src/module/template/utils/template-setting-keys";

export const templateSettingSeed = CANONICAL_LETTER_TEMPLATE_SETTINGS.map(
	(row) => ({
		id: row.id,
		templateKey: TemplateKey.LETTER,
		resourceTypeKey:
			row.resourceTypeKey === "FONT"
				? ResourceTypeKey.FONT
				: ResourceTypeKey.STYLE,
		code: row.code,
		rank: row.rank,
		name: row.name,
		description: row.description,
	}),
);

/**
 * Idempotent canonical letter template_setting upsert.
 * Prefer natural key (template_id, code). Never uses TypeORM .save() —
 * that path raises 23505 on UQ_d3f19f45728c3061db03dcb1d63 when re-seeding.
 */
export const templateSettingSeedData = async (em: EntityManager) => {
	const letterTemplateId = templateSeed.find(
		(t) => t.code === TemplateKey.LETTER,
	)?.id;
	if (!letterTemplateId) return;

	for (const row of templateSettingSeed) {
		const resourceTypeId = resourceTypeSeed.find(
			(r) => r.code === row.resourceTypeKey,
		)?.id;
		if (!resourceTypeId) continue;

		const params = [
			row.id,
			letterTemplateId,
			resourceTypeId,
			row.code,
			row.rank,
			JSON.stringify(row.name),
			JSON.stringify(row.description ?? null),
		];

		const existing: Array<{ id: string }> = await em.query(
			`
			SELECT "id"
			FROM "record"."template_setting"
			WHERE "template_id" = $1 AND "code" = $2
			LIMIT 1
			`,
			[letterTemplateId, row.code],
		);

		if (existing[0]?.id) {
			await em.query(
				`
				UPDATE "record"."template_setting"
				SET
					"resource_type_id" = $2,
					"rank" = $3,
					"name" = $4::jsonb,
					"description" = $5::jsonb,
					"updated_at" = now()
				WHERE "id" = $1
				`,
				[
					existing[0].id,
					resourceTypeId,
					row.rank,
					JSON.stringify(row.name),
					JSON.stringify(row.description ?? null),
				],
			);
			continue;
		}

		await withSavepoint(
			em,
			`template_setting_${row.code}`,
			async () => {
				await em.query(
					`
					INSERT INTO "record"."template_setting" (
						"id",
						"template_id",
						"resource_type_id",
						"code",
						"rank",
						"name",
						"description"
					)
					VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7::jsonb)
					ON CONFLICT ON CONSTRAINT "UQ_d3f19f45728c3061db03dcb1d63" DO UPDATE SET
						"resource_type_id" = EXCLUDED."resource_type_id",
						"rank" = EXCLUDED."rank",
						"name" = EXCLUDED."name",
						"description" = EXCLUDED."description",
						"updated_at" = now()
					`,
					params,
				);
			},
			async () => {
				await em.query(
					`
					UPDATE "record"."template_setting"
					SET
						"resource_type_id" = $3,
						"rank" = $4,
						"name" = $5::jsonb,
						"description" = $6::jsonb,
						"updated_at" = now()
					WHERE "template_id" = $1 AND "code" = $2
					`,
					[
						letterTemplateId,
						row.code,
						resourceTypeId,
						row.rank,
						JSON.stringify(row.name),
						JSON.stringify(row.description ?? null),
					],
				);
			},
		);
	}
};
