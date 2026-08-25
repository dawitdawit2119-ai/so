import { MigrationInterface, QueryRunner } from "typeorm";

export class UnitCofigEtensio1786469392864 implements MigrationInterface {
	name = "UnitCofigEtensio1786469392864";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "can_receivers_list_have_multiple_column" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "can_receivers_list_have_multiple_column"`,
		);
	}
}
