import { MigrationInterface, QueryRunner } from "typeorm";

export class FullTextSearch1769300000000 implements MigrationInterface {
	name = "FullTextSearch1769300000000";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE IF NOT EXISTS dms.typeorm_metadata (
					"type" varchar(255) NOT NULL,
					"database" varchar(255) DEFAULT NULL,
					"schema" varchar(255) DEFAULT NULL,
					"table" varchar(255) DEFAULT NULL,
					"name" varchar(255) DEFAULT NULL,
					"value" text
			)`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."folders" ADD COLUMN IF NOT EXISTS "search_vector" tsvector GENERATED ALWAYS AS (
				to_tsvector('simple', coalesce(name ->> 'en', '') || ' ' || coalesce(name ->> 'am', ''))
			) STORED`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."documents" ADD COLUMN IF NOT EXISTS "search_vector" tsvector GENERATED ALWAYS AS (
				to_tsvector('simple', coalesce(name ->> 'en', '') || ' ' || coalesce(name ->> 'am', ''))
			) STORED`,
		);

		await queryRunner.query(
			`CREATE INDEX IF NOT EXISTS "IDX_dms_folders_search_vector" ON "dms"."folders" USING GIN ("search_vector")`,
		);
		await queryRunner.query(
			`CREATE INDEX IF NOT EXISTS "IDX_dms_documents_search_vector" ON "dms"."documents" USING GIN ("search_vector")`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`DROP INDEX IF EXISTS "dms"."IDX_dms_documents_search_vector"`,
		);
		await queryRunner.query(
			`DROP INDEX IF EXISTS "dms"."IDX_dms_folders_search_vector"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."documents" DROP COLUMN IF EXISTS "search_vector"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."folders" DROP COLUMN IF EXISTS "search_vector"`,
		);
		await queryRunner.query("DROP TABLE IF EXISTS typeorm_metadata");
	}
}
