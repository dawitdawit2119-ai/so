import { MigrationInterface, QueryRunner } from "typeorm";

export class Cascade1769060121135 implements MigrationInterface {
	name = "Cascade1769060121135";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."document_versions" DROP CONSTRAINT "FK_c3b2b4259363d6c0e01086578dd"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_versions" ADD CONSTRAINT "FK_c3b2b4259363d6c0e01086578dd" FOREIGN KEY ("editor_id") REFERENCES "dms"."document_collaborators"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."document_versions" DROP CONSTRAINT "FK_c3b2b4259363d6c0e01086578dd"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_versions" ADD CONSTRAINT "FK_c3b2b4259363d6c0e01086578dd" FOREIGN KEY ("editor_id") REFERENCES "dms"."document_collaborators"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}
}
