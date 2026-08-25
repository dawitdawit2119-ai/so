import { MigrationInterface, QueryRunner } from "typeorm";

export class CanUserAddExternalForYourReference1780391345765
	implements MigrationInterface
{
	name = "CanUserAddExternalForYourReference1780391345765";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "can_user_add_external_for_your_reference" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "can_user_add_external_for_your_reference"`,
		);
	}
}
