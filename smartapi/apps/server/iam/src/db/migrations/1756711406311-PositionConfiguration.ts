import { MigrationInterface, QueryRunner } from "typeorm";

export class PositionConfiguration1756711406311 implements MigrationInterface {
	name = "PositionConfiguration1756711406311";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."position_configurations" DROP COLUMN "skip_workflow_if_not_assigned"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_configurations" ADD "skip_workflow_if_not_assigned" boolean`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."position_configurations" DROP COLUMN "skip_workflow_if_not_assigned"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_configurations" ADD "skip_workflow_if_not_assigned" jsonb`,
		);
	}
}
