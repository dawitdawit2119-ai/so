import { MigrationInterface, QueryRunner } from "typeorm";

export class DocCollab1773413301133 implements MigrationInterface {
	name = "DocCollab1773413301133";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" ADD CONSTRAINT "CHK_9f8884a8366a4726d605a63da9" CHECK (("document_id" IS NOT NULL AND "folder_id" IS NULL) OR ("document_id" IS NULL AND "folder_id" IS NOT NULL))`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" ADD CONSTRAINT "UQ_folder_user_collaborator" UNIQUE ("folder_id", "user_id")`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" ADD CONSTRAINT "UQ_document_user_collaborator" UNIQUE ("document_id", "user_id")`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" DROP CONSTRAINT "UQ_document_user_collaborator"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" DROP CONSTRAINT "UQ_folder_user_collaborator"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" DROP CONSTRAINT "CHK_9f8884a8366a4726d605a63da9"`,
		);
	}
}
