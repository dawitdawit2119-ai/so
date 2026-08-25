import { MigrationInterface, QueryRunner } from "typeorm";

export class HeaderAndFooter1752137664493 implements MigrationInterface {
	name = "HeaderAndFooter1752137664493";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ADD "suffix" text`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ADD "prefix" text`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" DROP COLUMN "prefix"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" DROP COLUMN "suffix"`,
		);
	}
}
