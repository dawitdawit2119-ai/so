import { MigrationInterface, QueryRunner } from "typeorm";

export class UnitConfigForDate1779306663775 implements MigrationInterface {
	name = "UnitConfigForDate1779306663775";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "can_record_date_have_time" boolean NOT NULL DEFAULT true`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "can_record_date_have_time"`,
		);
	}
}
