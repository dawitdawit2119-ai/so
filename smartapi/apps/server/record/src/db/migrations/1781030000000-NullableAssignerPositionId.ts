import { MigrationInterface, QueryRunner } from "typeorm";

export class NullableAssignerPositionId1781030000000
	implements MigrationInterface
{
	name = "NullableAssignerPositionId1781030000000";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ALTER COLUMN "assigner_position_id" DROP NOT NULL`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ALTER COLUMN "assigner_position_id" SET NOT NULL`,
		);
	}
}
