import { Injectable } from "@nestjs/common";
import { DataSource, EntityManager } from "typeorm";
import { runSeeder, Seeder, SeederConstructor } from "typeorm-extension";
import {
	RecordType,
	RecordStatus,
	RecordTag,
	Template,
	ResourceType,
} from "./dist-seeder-entities";
import { recordTypeSeed } from "./record-type.seed";
import { seedRecordStatus } from "./record-status.seed";
import { recordTagSeed } from "./record-tag.seed";
import { templateSeed } from "./template.seed";
import { resourceTypeSeed } from "./resource-type.seed";
import { templateSettingSeedData } from "./template-setting.seed";
import { templateSettingValueSeedData } from "./template-setting-value.seed";
import { recordTemplateSeed } from "./record-template.seed";
import { createSeederDataSource } from "./seeder-data-source";
import { withSavepoint } from "./seed-utils";

@Injectable()
export class DataSeeder implements Seeder {
	public async run(dataSource: DataSource): Promise<any> {
		await dataSource.initialize();

		await dataSource.transaction(async (transactionalEntityManager) => {
			await withSavepoint(transactionalEntityManager, "record_types", () =>
				transactionalEntityManager
					.getRepository(RecordType)
					.upsert(recordTypeSeed, { conflictPaths: { key: true } }),
			);
			await withSavepoint(transactionalEntityManager, "record_tags", () =>
				transactionalEntityManager
					.getRepository(RecordTag)
					.upsert(recordTagSeed, { conflictPaths: { key: true } }),
			);
			await withSavepoint(transactionalEntityManager, "record_statuses", () =>
				transactionalEntityManager
					.getRepository(RecordStatus)
					.upsert(seedRecordStatus, { conflictPaths: { key: true } }),
			);
			await withSavepoint(transactionalEntityManager, "templates", () =>
				transactionalEntityManager
					.getRepository(Template)
					.upsert(templateSeed, { conflictPaths: { code: true } }),
			);
			await withSavepoint(transactionalEntityManager, "resource_types", () =>
				transactionalEntityManager
					.getRepository(ResourceType)
					.upsert(resourceTypeSeed, { conflictPaths: { code: true } }),
			);

			await withSavepoint(transactionalEntityManager, "record_templates", () =>
				this.seedRecordTemplates(transactionalEntityManager),
			);

			await withSavepoint(transactionalEntityManager, "template_settings", () =>
				templateSettingSeedData(transactionalEntityManager),
			);
			await withSavepoint(
				transactionalEntityManager,
				"template_setting_values",
				() => templateSettingValueSeedData(transactionalEntityManager),
			);
		});

		dataSource.destroy();
	}

	private async seedRecordTemplates(transactionalEntityManager: EntityManager) {
		for (const t of recordTemplateSeed) {
			await withSavepoint(
				transactionalEntityManager,
				`record_template_${t.key}_${t.locale}`,
				async () => {
					await transactionalEntityManager.query(
						`
						INSERT INTO "record"."record_templates" (
							"id",
							"key",
							"locale",
							"name",
							"unit_id"
						)
						SELECT
							uuid_generate_v4(),
							$1::varchar,
							$2::varchar,
							$3::jsonb,
							NULL::uuid
						WHERE NOT EXISTS (
							SELECT 1
							FROM "record"."record_templates" rt
							WHERE rt."key" = $1::varchar
								AND rt."locale" = $2::varchar
								AND rt."unit_id" IS NULL
						)
						`,
						[t.key, t.locale, JSON.stringify(t.name)],
					);
				},
			);
		}
	}
}

const dataSource = createSeederDataSource();
const applicationSeederConstructor: SeederConstructor = DataSeeder;
(async () => {
	await runSeeder(dataSource, applicationSeederConstructor);
})();
