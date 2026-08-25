import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordDelegation1773986113115 implements MigrationInterface {
	name = "RecordDelegation1773986113115";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "is_delegation" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "is_delegation"`,
		);
	}
}
