import { MigrationInterface, QueryRunner } from "typeorm";

export class ApprovalRequiredForPositionChange1783488906779
	implements MigrationInterface
{
	name = "ApprovalRequiredForPositionChange1783488906779";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "is_approval_required_for_position_change" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "is_approval_required_for_position_change"`,
		);
	}
}
