import { MigrationInterface, QueryRunner } from "typeorm";

export class CanAssignRecordPositionType1780410000000
	implements MigrationInterface
{
	name = "CanAssignRecordPositionType1780410000000";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."position_type_configuration" ADD "can_assign_record" boolean NOT NULL DEFAULT true`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."position_type_configuration" DROP COLUMN "can_assign_record"`,
		);
	}
}
