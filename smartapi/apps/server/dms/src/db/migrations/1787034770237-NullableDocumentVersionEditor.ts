import { MigrationInterface, QueryRunner } from "typeorm";

export class NullableDocumentVersionEditor1787034770237
	implements MigrationInterface
{
	name = "NullableDocumentVersionEditor1787034770237";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."document_versions" DROP CONSTRAINT "FK_c3b2b4259363d6c0e01086578dd"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_versions" ALTER COLUMN "editor_id" DROP NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_versions" ADD CONSTRAINT "FK_c3b2b4259363d6c0e01086578dd" FOREIGN KEY ("editor_id") REFERENCES "dms"."document_collaborators"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."document_versions" DROP CONSTRAINT "FK_c3b2b4259363d6c0e01086578dd"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_versions" ALTER COLUMN "editor_id" SET NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_versions" ADD CONSTRAINT "FK_c3b2b4259363d6c0e01086578dd" FOREIGN KEY ("editor_id") REFERENCES "dms"."document_collaborators"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}
}
