import { MigrationInterface, QueryRunner } from "typeorm";

export class PositionConfiguration1758248452497 implements MigrationInterface {
	name = "PositionConfiguration1758248452497";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."position_configurations" ADD "can_create_record" boolean NOT NULL DEFAULT true`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."position_configurations" DROP COLUMN "can_create_record"`,
		);
	}
}
