import { MigrationInterface, QueryRunner } from "typeorm";

export class AddIsForAllToRecordContent1781550427000
	implements MigrationInterface
{
	name = "AddIsForAllToRecordContent1781550427000";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ADD "is_for_all" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" DROP COLUMN "is_for_all"`,
		);
	}
}
