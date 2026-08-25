import { MigrationInterface, QueryRunner } from "typeorm";

export class UnitConfigWithTagBasedReferenceNumber1780396233159
	implements MigrationInterface
{
	name = "UnitConfigWithTagBasedReferenceNumber1780396233159";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "can_have_tag_based_reference_number" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "can_have_tag_based_reference_number"`,
		);
	}
}
