import { MigrationInterface, QueryRunner } from "typeorm";

export class SaveType1773413154442 implements MigrationInterface {
	name = "SaveType1773413154442";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" DROP CONSTRAINT "CHK_9f8884a8366a4726d605a63da9"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" DROP CONSTRAINT "UQ_folder_collaborator"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" DROP CONSTRAINT "UQ_document_collaborator"`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" ADD CONSTRAINT "UQ_document_collaborator" UNIQUE ("document_id", "employee_position_id")`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" ADD CONSTRAINT "UQ_folder_collaborator" UNIQUE ("employee_position_id", "folder_id")`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" ADD CONSTRAINT "CHK_9f8884a8366a4726d605a63da9" CHECK ((((document_id IS NOT NULL) AND (folder_id IS NULL)) OR ((document_id IS NULL) AND (folder_id IS NOT NULL))))`,
		);
	}
}
