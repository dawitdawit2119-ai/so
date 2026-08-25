import { MigrationInterface, QueryRunner } from "typeorm";

export class SealedAttachment1753111242182 implements MigrationInterface {
	name = "SealedAttachment1753111242182";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_attachments" ADD "sealedFileInfo" jsonb`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_attachments" DROP COLUMN "sealedFileInfo"`,
		);
	}
}
