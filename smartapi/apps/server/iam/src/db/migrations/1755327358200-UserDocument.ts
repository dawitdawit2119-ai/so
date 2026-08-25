import { MigrationInterface, QueryRunner } from "typeorm";

export class UserDocument1755327358200 implements MigrationInterface {
	name = "UserDocument1755327358200";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."user_documents" ADD "is_current" boolean NOT NULL DEFAULT false`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_documents" ADD "uploaded_successfully" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."user_documents" DROP COLUMN "uploaded_successfully"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_documents" DROP COLUMN "is_current"`,
		);
	}
}
