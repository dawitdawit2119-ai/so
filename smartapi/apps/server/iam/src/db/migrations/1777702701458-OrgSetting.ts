import { MigrationInterface, QueryRunner } from "typeorm";

export class OrgSetting1777702701458 implements MigrationInterface {
	name = "OrgSetting1777702701458";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "can_ro_return" boolean NOT NULL DEFAULT true`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "can_ro_return"`,
		);
	}
}
