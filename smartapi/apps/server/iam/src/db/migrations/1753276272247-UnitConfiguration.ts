import { MigrationInterface, QueryRunner } from "typeorm";

export class UnitConfiguration1753276272247 implements MigrationInterface {
	name = "UnitConfiguration1753276272247";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "internalSuffix" jsonb`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "internalSuffixCC" jsonb`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "internalPrefix" jsonb`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "internalPrefixCC" jsonb`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "reference_number_prefix" character varying`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "reference_number_prefix"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "internalPrefixCC"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "internalPrefix"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "internalSuffixCC"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "internalSuffix"`,
		);
	}
}
