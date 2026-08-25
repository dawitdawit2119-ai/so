import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordReplies1781261014390 implements MigrationInterface {
	name = "RecordReplies1781261014390";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_replies" ADD "tenant_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_replies" ADD "amharic_created_at" character varying`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_replies" ADD "amharic_updated_at" character varying`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_replies" DROP COLUMN "amharic_updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_replies" DROP COLUMN "amharic_created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_replies" DROP COLUMN "tenant_id"`,
		);
	}
}
