import { MigrationInterface, QueryRunner } from "typeorm";

export class TinNumber1783632842720 implements MigrationInterface {
	name = "TinNumber1783632842720";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."users" ADD "tin_number" character varying`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."users" ADD CONSTRAINT "UQ_770af00e1b45900694243e3fb01" UNIQUE ("tin_number")`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."users" DROP CONSTRAINT "UQ_770af00e1b45900694243e3fb01"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."users" DROP COLUMN "tin_number"`,
		);
	}
}
