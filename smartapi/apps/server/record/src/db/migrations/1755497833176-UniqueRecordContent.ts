import { MigrationInterface, QueryRunner } from "typeorm";

export class UniqueRecordContent1755497833176 implements MigrationInterface {
	name = "UniqueRecordContent1755497833176";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ADD CONSTRAINT "UQ_cf6559ae4b656d2fefc1ae49b83" UNIQUE ("record_id", "version")`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" DROP CONSTRAINT "UQ_cf6559ae4b656d2fefc1ae49b83"`,
		);
	}
}
