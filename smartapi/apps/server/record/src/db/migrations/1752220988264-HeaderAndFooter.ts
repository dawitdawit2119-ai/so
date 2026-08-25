import { MigrationInterface, QueryRunner } from "typeorm";

export class HeaderAndFooter1752220988264 implements MigrationInterface {
	name = "HeaderAndFooter1752220988264";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ADD "suffixCC" text`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ADD "prefixCC" text`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" DROP COLUMN "prefixCC"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" DROP COLUMN "suffixCC"`,
		);
	}
}
