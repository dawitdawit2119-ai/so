import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordCollaborationSignature1750056952886
	implements MigrationInterface
{
	name = "RecordCollaborationSignature1750056952886";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_attachments" RENAME COLUMN "isCurrent" TO "is_current"`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_attachments" RENAME COLUMN "is_current" TO "isCurrent"`,
		);
	}
}
