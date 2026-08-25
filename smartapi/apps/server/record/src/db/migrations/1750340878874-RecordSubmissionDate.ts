import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordSubmissionDate1750340878874 implements MigrationInterface {
	name = "RecordSubmissionDate1750340878874";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "submittedDate" TIMESTAMP WITH TIME ZONE`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "dispatchedDate" TIMESTAMP WITH TIME ZONE`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "dispatchedDate"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "submittedDate"`,
		);
	}
}
