import { MigrationInterface, QueryRunner } from "typeorm";

export class UploadedSuccessfully1748066472857 implements MigrationInterface {
	name = "UploadedSuccessfully1748066472857";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_stamps" ADD "uploadedSuccessfully" boolean NOT NULL DEFAULT false`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_signatures" ADD "uploadedSuccessfully" boolean NOT NULL DEFAULT false`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_seals" ADD "uploadedSuccessfully" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_seals" DROP COLUMN "uploadedSuccessfully"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_signatures" DROP COLUMN "uploadedSuccessfully"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_stamps" DROP COLUMN "uploadedSuccessfully"`,
		);
	}
}
