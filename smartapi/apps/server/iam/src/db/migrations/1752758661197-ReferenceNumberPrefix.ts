import { MigrationInterface, QueryRunner } from "typeorm";

export class ReferenceNumberPrefix1752758661197 implements MigrationInterface {
	name = "ReferenceNumberPrefix1752758661197";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."units" ADD "reference_number_prefix" character varying`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."units" DROP COLUMN "reference_number_prefix"`,
		);
	}
}
