import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordDmsLinkBaseDocumentVersion1784745743672
	implements MigrationInterface
{
	name = "RecordDmsLinkBaseDocumentVersion1784745743672";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_dms_links" ADD COLUMN IF NOT EXISTS "base_document_version_id" uuid`,
		);
		// Prefer earliest DMS version (pristine template) for existing links.
		await queryRunner.query(
			`UPDATE "record"."record_dms_links" AS l
			 SET "base_document_version_id" = sub.id
			 FROM (
			   SELECT DISTINCT ON (document_id) document_id, id
			   FROM "dms"."document_versions"
			   ORDER BY document_id, version_number ASC
			 ) AS sub
			 WHERE l.document_id = sub.document_id
			   AND l.base_document_version_id IS NULL`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_dms_links" DROP COLUMN IF EXISTS "base_document_version_id"`,
		);
	}
}
