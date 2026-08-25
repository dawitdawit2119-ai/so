import { MigrationInterface, QueryRunner } from "typeorm";

export class InternalMemoReferenceNumber1760424122000
	implements MigrationInterface
{
	name = "InternalMemoReferenceNumber1760424122000";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "internal_memo_reference_number_prefix" character varying`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "internal_memo_reference_number_prefix"`,
		);
	}
}
