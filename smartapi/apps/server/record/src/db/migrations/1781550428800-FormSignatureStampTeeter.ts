import { MigrationInterface, QueryRunner } from "typeorm";

export class FormSignatureStampTeeter1781550428800
	implements MigrationInterface
{
	name = "FormSignatureStampTeeter1781550428800";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."form_signature_stamps" ALTER COLUMN "name" DROP NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."form_signature_stamps" ADD "teeter_file_info" jsonb`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."form_signature_stamps" ADD "has_teeter" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."form_signature_stamps" DROP COLUMN "has_teeter"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."form_signature_stamps" DROP COLUMN "teeter_file_info"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."form_signature_stamps" ALTER COLUMN "name" SET NOT NULL`,
		);
	}
}
