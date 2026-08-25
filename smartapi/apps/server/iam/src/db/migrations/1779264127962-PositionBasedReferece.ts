import { MigrationInterface, QueryRunner } from "typeorm";

export class PositionBasedReferece1779264127962 implements MigrationInterface {
	name = "PositionBasedReferece1779264127962";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "can_position_based_reference_be_used_for_all_types" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "can_position_based_reference_be_used_for_all_types"`,
		);
	}
}
