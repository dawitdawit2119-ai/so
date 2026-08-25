import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordApprovedDate1757143520750 implements MigrationInterface {
	name = "RecordApprovedDate1757143520750";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "approved_date" TIMESTAMP WITH TIME ZONE`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "amharic_approved_date" text`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "amharic_approved_date"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "approved_date"`,
		);
	}
}
