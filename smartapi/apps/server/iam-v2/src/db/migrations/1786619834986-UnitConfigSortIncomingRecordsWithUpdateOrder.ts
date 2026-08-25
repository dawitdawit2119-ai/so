import { MigrationInterface, QueryRunner } from "typeorm";

export class UnitConfigSortIncomingRecordsWithUpdateOrder1786619834986
	implements MigrationInterface
{
	name = "UnitConfigSortIncomingRecordsWithUpdateOrder1786619834986";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "sort_incoming_records_with_update_order" boolean NOT NULL DEFAULT true`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "sort_incoming_records_with_update_order"`,
		);
	}
}
