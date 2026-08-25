import { MigrationInterface, QueryRunner } from "typeorm";

export class ContentAmharicDate1755261457514 implements MigrationInterface {
	name = "ContentAmharicDate1755261457514";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ADD "amharic_created_at" text`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" DROP COLUMN "amharic_created_at"`,
		);
	}
}
