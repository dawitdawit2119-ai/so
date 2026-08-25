import { MigrationInterface, QueryRunner } from "typeorm";

export class UnitConfigMigration1779829594315 implements MigrationInterface {
	name = "UnitConfigMigration1779829594315";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "can_record_date_label_has_localization" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "can_record_date_label_has_localization"`,
		);
	}
}
