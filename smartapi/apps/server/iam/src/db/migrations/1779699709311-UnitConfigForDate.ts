import { MigrationInterface, QueryRunner } from "typeorm";

export class UnitConfigForDate1779699709311 implements MigrationInterface {
	name = "UnitConfigForDate1779699709311";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "can_internal_memo_require_position_based_reference_number" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "can_internal_memo_require_position_based_reference_number"`,
		);
	}
}
