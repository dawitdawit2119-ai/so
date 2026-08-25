import { MigrationInterface, QueryRunner } from "typeorm";

export class SoftDelete1767638174417 implements MigrationInterface {
	name = "SoftDelete1767638174417";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."document_versions" DROP CONSTRAINT "FK_ac75577bca976d6d581b0f459b6"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" DROP CONSTRAINT "FK_7827902a130b9d8aba1827fa76f"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."documents" ADD "deleted_at" TIMESTAMP WITH TIME ZONE`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" ADD CONSTRAINT "UQ_document_collaborator" UNIQUE ("document_id", "employee_position_id")`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_versions" ADD CONSTRAINT "FK_ac75577bca976d6d581b0f459b6" FOREIGN KEY ("document_id") REFERENCES "dms"."documents"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" ADD CONSTRAINT "FK_7827902a130b9d8aba1827fa76f" FOREIGN KEY ("document_id") REFERENCES "dms"."documents"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" DROP CONSTRAINT "FK_7827902a130b9d8aba1827fa76f"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_versions" DROP CONSTRAINT "FK_ac75577bca976d6d581b0f459b6"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" DROP CONSTRAINT "UQ_document_collaborator"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."documents" DROP COLUMN "deleted_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" ADD CONSTRAINT "FK_7827902a130b9d8aba1827fa76f" FOREIGN KEY ("document_id") REFERENCES "dms"."documents"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_versions" ADD CONSTRAINT "FK_ac75577bca976d6d581b0f459b6" FOREIGN KEY ("document_id") REFERENCES "dms"."documents"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}
}
