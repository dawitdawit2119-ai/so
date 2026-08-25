import { MigrationInterface, QueryRunner } from "typeorm";

export class IsHrApprovalRequired1786784317109 implements MigrationInterface {
	name = "IsHrApprovalRequired1786784317109";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "is_hr_approval_required" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "is_hr_approval_required"`,
		);
	}
}
