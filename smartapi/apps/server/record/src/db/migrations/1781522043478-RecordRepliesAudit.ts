import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordRepliesAudit1781522043478 implements MigrationInterface {
	name = "RecordRepliesAudit1781522043478";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_replies" DROP COLUMN "tenant_id"`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_replies" ADD "tenant_id" uuid NOT NULL`,
		);
	}
}
