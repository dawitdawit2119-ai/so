import { MigrationInterface, QueryRunner } from "typeorm";

export class ReferenceNumberLocalization1780384401959
	implements MigrationInterface
{
	name = "ReferenceNumberLocalization1780384401959";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "can_user_skip_level" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "can_user_skip_level"`,
		);
	}
}
