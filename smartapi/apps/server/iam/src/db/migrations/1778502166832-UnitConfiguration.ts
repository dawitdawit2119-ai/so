import { MigrationInterface, QueryRunner } from "typeorm";

export class UnitConfiguration1778502166832 implements MigrationInterface {
	name = "UnitConfiguration1778502166832";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "can_collaboration_be_created_for_all" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "can_collaboration_be_created_for_all"`,
		);
	}
}
