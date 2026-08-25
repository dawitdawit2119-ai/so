import { MigrationInterface, QueryRunner } from "typeorm";

export class BankRecordTypeMigration1783410800209
	implements MigrationInterface
{
	name = "BankRecordTypeMigration1783410800209";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_settings" DROP CONSTRAINT "FK_unit_settings_unit_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "can_create_bank_related_records" boolean NOT NULL DEFAULT false`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "can_send_to_branch" boolean NOT NULL DEFAULT false`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_configurations" ADD "can_receive_bank_records" boolean NOT NULL DEFAULT false`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_settings" ADD CONSTRAINT "FK_f8fbe07eb183f13c8c7060a7728" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_settings" DROP CONSTRAINT "FK_f8fbe07eb183f13c8c7060a7728"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_configurations" DROP COLUMN "can_receive_bank_records"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "can_send_to_branch"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "can_create_bank_related_records"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_settings" ADD CONSTRAINT "FK_unit_settings_unit_id" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}
}
