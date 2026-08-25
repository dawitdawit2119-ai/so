import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordCollaborationSignature1750055602019
	implements MigrationInterface
{
	name = "RecordCollaborationSignature1750055602019";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_attachments" ADD "isCurrent" boolean NOT NULL DEFAULT true`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_attachments" DROP COLUMN "isCurrent"`,
		);
	}
}
