import { MigrationInterface, QueryRunner } from "typeorm";

export class FullTextSearchMetadataFix1771100000000
	implements MigrationInterface
{
	name = "FullTextSearchMetadataFix1771100000000";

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
			`DELETE FROM "dms"."typeorm_metadata"
			WHERE "type" = 'GENERATED_COLUMN'
				AND "schema" = 'dms'
				AND "table" IN ('folders', 'documents')
				AND "name" = 'search_vector'`,
		);

		await queryRunner.query(
			`INSERT INTO "dms"."typeorm_metadata" ("type", "database", "schema", "table", "name", "value")
			VALUES
				('GENERATED_COLUMN', current_database(), 'dms', 'folders', 'search_vector', 'to_tsvector(''english'', coalesce(name ->> ''en'', '''') || '' '' || coalesce(name ->> ''am'', ''''))'),
				('GENERATED_COLUMN', current_database(), 'dms', 'documents', 'search_vector', 'to_tsvector(''english'', coalesce(name ->> ''en'', '''') || '' '' || coalesce(name ->> ''am'', ''''))')`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`DELETE FROM "dms"."typeorm_metadata"
			WHERE "type" = 'GENERATED_COLUMN'
				AND "schema" = 'dms'
				AND "table" IN ('folders', 'documents')
				AND "name" = 'search_vector'`,
		);
	}
}
