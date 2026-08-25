import { MigrationInterface, QueryRunner } from "typeorm";

export class StampAndSignature1748064931649 implements MigrationInterface {
	name = "StampAndSignature1748064931649";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_stamps" RENAME COLUMN "stamp" TO "fileInfo"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_signatures" RENAME COLUMN "signature" TO "fileInfo"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_stamps" DROP COLUMN "fileInfo"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_stamps" ADD "fileInfo" jsonb NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_signatures" DROP COLUMN "fileInfo"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_signatures" ADD "fileInfo" jsonb NOT NULL`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_signatures" DROP COLUMN "fileInfo"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_signatures" ADD "fileInfo" text NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_stamps" DROP COLUMN "fileInfo"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_stamps" ADD "fileInfo" text NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_signatures" RENAME COLUMN "fileInfo" TO "signature"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_stamps" RENAME COLUMN "fileInfo" TO "stamp"`,
		);
	}
}
