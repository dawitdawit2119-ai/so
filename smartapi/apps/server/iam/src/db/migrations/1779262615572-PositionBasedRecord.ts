import { MigrationInterface, QueryRunner } from "typeorm";

export class PositionBasedRecord1779262615572 implements MigrationInterface {
	name = "PositionBasedRecord1779262615572";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "can_position_based_records_be_created" boolean NOT NULL DEFAULT true`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "can_position_based_records_be_created"`,
		);
	}
}
