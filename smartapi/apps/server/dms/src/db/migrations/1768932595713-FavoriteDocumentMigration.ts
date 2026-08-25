import { MigrationInterface, QueryRunner } from "typeorm";

export class FavoriteDocumentMigration1768932595713
	implements MigrationInterface
{
	name = "FavoriteDocumentMigration1768932595713";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "dms"."favorite_documents" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "amharic_created_at" character varying, "amharic_updated_at" character varying, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "employee_position_id" uuid NOT NULL, "document_id" uuid, "folder_id" uuid, CONSTRAINT "UQ_de54f96097a440f1ea84ab040ab" UNIQUE ("employee_position_id", "folder_id"), CONSTRAINT "UQ_11a3405b7034efc42d0aa892fb5" UNIQUE ("employee_position_id", "document_id"), CONSTRAINT "CHK_456ad7183bb5cbf25722996ad7" CHECK (("document_id" IS NULL AND "folder_id" IS NULL)), CONSTRAINT "CHK_6a8561612db9b83512b949d0c1" CHECK (NOT ("document_id" IS NULL AND "folder_id" IS NULL)), CONSTRAINT "PK_767ab7d42d379ae7c20952091e7" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."favorite_documents" ADD CONSTRAINT "FK_a4beb1d3504140ea7658e49fede" FOREIGN KEY ("employee_position_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."favorite_documents" ADD CONSTRAINT "FK_2fde9f8fc6f16547d8b597bc34d" FOREIGN KEY ("document_id") REFERENCES "dms"."documents"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."favorite_documents" ADD CONSTRAINT "FK_fb63ca8806a1597dd1f84541bd0" FOREIGN KEY ("folder_id") REFERENCES "dms"."folders"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."favorite_documents" DROP CONSTRAINT "FK_fb63ca8806a1597dd1f84541bd0"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."favorite_documents" DROP CONSTRAINT "FK_2fde9f8fc6f16547d8b597bc34d"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."favorite_documents" DROP CONSTRAINT "FK_a4beb1d3504140ea7658e49fede"`,
		);
		await queryRunner.query(`DROP TABLE "dms"."favorite_documents"`);
	}
}
