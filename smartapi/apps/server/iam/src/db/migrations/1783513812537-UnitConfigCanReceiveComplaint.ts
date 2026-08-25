import { MigrationInterface, QueryRunner } from "typeorm";

export class UnitConfigCanReceiveComplaint1783513812537
	implements MigrationInterface
{
	name = "UnitConfigCanReceiveComplaint1783513812537";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "can_receive_complaint" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "can_receive_complaint"`,
		);
	}
}
