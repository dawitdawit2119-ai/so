import { MigrationInterface, QueryRunner } from "typeorm";

export class FolderCollaboratorMigration1769146717974
	implements MigrationInterface
{
	name = "FolderCollaboratorMigration1769146717974";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" ADD "folder_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" DROP CONSTRAINT "FK_7827902a130b9d8aba1827fa76f"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" DROP CONSTRAINT "UQ_document_collaborator"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" ALTER COLUMN "document_id" DROP NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" ADD CONSTRAINT "CHK_9f8884a8366a4726d605a63da9" CHECK (("document_id" IS NOT NULL AND "folder_id" IS NULL) OR ("document_id" IS NULL AND "folder_id" IS NOT NULL))`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" ADD CONSTRAINT "UQ_folder_collaborator" UNIQUE ("folder_id", "employee_position_id")`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" ADD CONSTRAINT "UQ_document_collaborator" UNIQUE ("document_id", "employee_position_id")`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" ADD CONSTRAINT "FK_7827902a130b9d8aba1827fa76f" FOREIGN KEY ("document_id") REFERENCES "dms"."documents"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" ADD CONSTRAINT "FK_e0886dc5b992db02a76a16656b8" FOREIGN KEY ("folder_id") REFERENCES "dms"."folders"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" DROP CONSTRAINT "FK_e0886dc5b992db02a76a16656b8"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" DROP CONSTRAINT "FK_7827902a130b9d8aba1827fa76f"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" DROP CONSTRAINT "UQ_document_collaborator"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" DROP CONSTRAINT "UQ_folder_collaborator"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" DROP CONSTRAINT "CHK_9f8884a8366a4726d605a63da9"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" ALTER COLUMN "document_id" SET NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" ADD CONSTRAINT "UQ_document_collaborator" UNIQUE ("document_id", "employee_position_id")`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" ADD CONSTRAINT "FK_7827902a130b9d8aba1827fa76f" FOREIGN KEY ("document_id") REFERENCES "dms"."documents"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" DROP COLUMN "folder_id"`,
		);
	}
}
