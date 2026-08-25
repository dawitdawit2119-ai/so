import { MigrationInterface, QueryRunner } from "typeorm";

export class FailedMigrationUnitId1757398701217 implements MigrationInterface {
	name = "FailedMigrationUnitId1757398701217";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."failed_migrations" ADD "unit_key" character varying NOT NULL DEFAULT 'CITY_GOVERNMENT_OF_ADDIS_ABABA_HOUSING_DEVELOPMENT_&_ADMINISTRATION_BUREAU_001'`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."failed_migrations" DROP COLUMN "unit_key"`,
		);
	}
}
