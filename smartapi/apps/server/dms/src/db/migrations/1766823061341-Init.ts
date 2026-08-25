import { MigrationInterface, QueryRunner } from "typeorm";

export class Init1766823061341 implements MigrationInterface {
	name = "Init1766823061341";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "dms"."document_versions" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "amharic_created_at" character varying, "amharic_updated_at" character varying, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "version_number" integer NOT NULL, "file_info" jsonb NOT NULL, "document_id" uuid NOT NULL, "editor_id" uuid NOT NULL, CONSTRAINT "PK_baf26dab035c6d6fc433f9dc6a2" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "dms"."documents" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "amharic_created_at" character varying, "amharic_updated_at" character varying, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" jsonb NOT NULL, "slug" character varying NOT NULL, "organization_id" uuid NOT NULL, "unit_id" uuid NOT NULL, "document_type" character varying NOT NULL, "initiator_id" uuid NOT NULL, CONSTRAINT "UQ_06f1e6b2d31b55696c2899a64d4" UNIQUE ("slug"), CONSTRAINT "UQ_f66863753fec1d1ee6d1aa389dd" UNIQUE ("slug", "organization_id"), CONSTRAINT "PK_ac51aa5181ee2036f5ca482857c" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "dms"."document_collaborators" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "amharic_created_at" character varying, "amharic_updated_at" character varying, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "document_id" uuid NOT NULL, "employee_position_id" uuid NOT NULL, CONSTRAINT "PK_0be3af3690bec77f82612034430" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_versions" ADD CONSTRAINT "FK_ac75577bca976d6d581b0f459b6" FOREIGN KEY ("document_id") REFERENCES "dms"."documents"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_versions" ADD CONSTRAINT "FK_c3b2b4259363d6c0e01086578dd" FOREIGN KEY ("editor_id") REFERENCES "dms"."document_collaborators"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."documents" ADD CONSTRAINT "FK_69427761f37533ae7767601a64b" FOREIGN KEY ("organization_id") REFERENCES "iam"."organizations"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."documents" ADD CONSTRAINT "FK_0aee8d71991bb7846ed4016d5af" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."documents" ADD CONSTRAINT "FK_198e35a39a699d179cb3558ebe4" FOREIGN KEY ("initiator_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" ADD CONSTRAINT "FK_7827902a130b9d8aba1827fa76f" FOREIGN KEY ("document_id") REFERENCES "dms"."documents"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" ADD CONSTRAINT "FK_0bdd50f214bfb45278b204c289d" FOREIGN KEY ("employee_position_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" DROP CONSTRAINT "FK_0bdd50f214bfb45278b204c289d"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" DROP CONSTRAINT "FK_7827902a130b9d8aba1827fa76f"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."documents" DROP CONSTRAINT "FK_198e35a39a699d179cb3558ebe4"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."documents" DROP CONSTRAINT "FK_0aee8d71991bb7846ed4016d5af"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."documents" DROP CONSTRAINT "FK_69427761f37533ae7767601a64b"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_versions" DROP CONSTRAINT "FK_c3b2b4259363d6c0e01086578dd"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_versions" DROP CONSTRAINT "FK_ac75577bca976d6d581b0f459b6"`,
		);
		await queryRunner.query(`DROP TABLE "dms"."document_collaborators"`);
		await queryRunner.query(`DROP TABLE "dms"."documents"`);
		await queryRunner.query(`DROP TABLE "dms"."document_versions"`);
	}
}
