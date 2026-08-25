import { MigrationInterface, QueryRunner } from "typeorm";

export class UnitConfigCanReceiversListHaveMultipleColumn1786454704195
	implements MigrationInterface
{
	name = "UnitConfigCanReceiversListHaveMultipleColumn1786454704195";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "can_receivers_list_have_multiple_column" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "can_receivers_list_have_multiple_column"`,
		);
	}
}
