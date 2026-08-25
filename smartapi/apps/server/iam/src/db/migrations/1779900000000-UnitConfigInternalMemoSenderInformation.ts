import { MigrationInterface, QueryRunner } from "typeorm";

export class UnitConfigInternalMemoSenderInformation1779900000000
	implements MigrationInterface
{
	name = "UnitConfigInternalMemoSenderInformation1779900000000";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "can_assign_custom_reference_number" boolean NOT NULL DEFAULT false`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "can_internal_memos_have_sender_information" boolean NOT NULL DEFAULT false`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "sender_information_scope" character varying`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "sender_information_scope"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "can_internal_memos_have_sender_information"`,
		);
	}
}
