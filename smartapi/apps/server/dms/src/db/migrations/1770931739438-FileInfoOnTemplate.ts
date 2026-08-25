import { MigrationInterface, QueryRunner } from "typeorm";

export class FileInfoOnTemplate1770931739438 implements MigrationInterface {
	name = "FileInfoOnTemplate1770931739438";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."document_templates" ADD "file_info" jsonb NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_templates" ADD "uploaded_successfully" boolean NOT NULL DEFAULT false`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_templates" ADD "is_current" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."document_templates" DROP COLUMN "is_current"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_templates" DROP COLUMN "uploaded_successfully"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_templates" DROP COLUMN "file_info"`,
		);
	}
}
