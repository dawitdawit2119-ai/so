import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordLayoutOverrides1782712574273 implements MigrationInterface {
	name = "RecordLayoutOverrides1782712574273";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD COLUMN IF NOT EXISTS "layout_overrides" jsonb`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD COLUMN IF NOT EXISTS "layout_snapshot" jsonb`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "layout_snapshot"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "layout_overrides"`,
		);
	}
}
