import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordApprovedDate1757317141806 implements MigrationInterface {
	name = "RecordApprovedDate1757317141806";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "letter_name" text`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "letter_name"`,
		);
	}
}
