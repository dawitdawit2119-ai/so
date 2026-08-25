import { MigrationInterface, QueryRunner } from "typeorm";

export class UnitConfigIncomingAssignmentsSeparated1779580800000
	implements MigrationInterface
{
	name = "UnitConfigIncomingAssignmentsSeparated1779580800000";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "can_incoming_assignments_be_separated" boolean NOT NULL DEFAULT true`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "can_incoming_assignments_be_separated"`,
		);
	}
}
