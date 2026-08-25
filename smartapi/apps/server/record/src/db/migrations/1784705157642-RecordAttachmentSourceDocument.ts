import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordAttachmentSourceDocument1784705157642
	implements MigrationInterface
{
	name = "RecordAttachmentSourceDocument1784705157642";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_attachments" ADD COLUMN IF NOT EXISTS "source_document_id" uuid`,
		);
		await queryRunner.query(
			`CREATE INDEX IF NOT EXISTS "IDX_record_attachments_source_document_id" ON "record"."record_attachments" ("source_document_id")`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`DROP INDEX IF EXISTS "record"."IDX_record_attachments_source_document_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_attachments" DROP COLUMN IF EXISTS "source_document_id"`,
		);
	}
}
