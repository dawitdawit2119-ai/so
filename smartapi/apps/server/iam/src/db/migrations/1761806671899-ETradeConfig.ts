import { MigrationInterface, QueryRunner } from "typeorm";

export class ETrade1761806671899 implements MigrationInterface {
	name = "ETrade1761806671899";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`ALTER TABLE "iam"."users" ADD "metadata" json`);
		await queryRunner.query(
			`ALTER TABLE "iam"."users" ADD "licenseNo" character varying`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."users" ADD CONSTRAINT "UQ_a7ebb67e0fe3f97faa6734dc8b2" UNIQUE ("licenseNo")`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."users" DROP CONSTRAINT "UQ_a7ebb67e0fe3f97faa6734dc8b2"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."users" DROP COLUMN "licenseNo"`,
		);
		await queryRunner.query(`ALTER TABLE "iam"."users" DROP COLUMN "metadata"`);
	}
}
