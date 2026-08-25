import { MigrationInterface, QueryRunner } from "typeorm";

export class LetterNumber1752559051175 implements MigrationInterface {
	name = "LetterNumber1752559051175";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "letter_number" character varying`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "metadata" jsonb`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "metadata"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "letter_number"`,
		);
	}
}
