import { MigrationInterface, QueryRunner } from "typeorm";

export class OrgConfigCanReceiveComplaint1783503282867
	implements MigrationInterface
{
	name = "OrgConfigCanReceiveComplaint1783503282867";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_configurations" ADD "can_receive_complaint" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_configurations" DROP COLUMN "can_receive_complaint"`,
		);
	}
}
