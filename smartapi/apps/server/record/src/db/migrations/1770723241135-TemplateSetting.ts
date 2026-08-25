import { MigrationInterface, QueryRunner } from "typeorm";

export class TemplateSetting1770723241135 implements MigrationInterface {
	name = "TemplateSetting1770723241135";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "record"."template" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "amharic_created_at" character varying, "amharic_updated_at" character varying, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "code" character varying NOT NULL, "name" jsonb NOT NULL, "description" jsonb, "isActive" boolean NOT NULL DEFAULT true, CONSTRAINT "UQ_9e7d1605c892378854eb44a1548" UNIQUE ("code"), CONSTRAINT "PK_fbae2ac36bd9b5e1e793b957b7f" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "record"."template_setting_value" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "amharic_created_at" character varying, "amharic_updated_at" character varying, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "template_setting_id" uuid NOT NULL, "unit_id" uuid, "resource_id" uuid, "value" text, CONSTRAINT "PK_5d7f05115a8454dc36a6e035c3d" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "record"."template_setting" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "amharic_created_at" character varying, "amharic_updated_at" character varying, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "template_id" uuid NOT NULL, "code" character varying NOT NULL, "name" jsonb NOT NULL, "description" jsonb, "resource_type_id" uuid NOT NULL, CONSTRAINT "UQ_d3f19f45728c3061db03dcb1d63" UNIQUE ("template_id", "code"), CONSTRAINT "PK_6743cb75962763b70ab0d9aac95" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."template_setting_value" ADD CONSTRAINT "FK_204fa418adeccdbdc23af9582b3" FOREIGN KEY ("template_setting_id") REFERENCES "record"."template_setting"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."template_setting_value" ADD CONSTRAINT "FK_b1d614b39921ada64964442236b" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."template_setting_value" ADD CONSTRAINT "FK_34be0c2f9956017cc756a5019cf" FOREIGN KEY ("resource_id") REFERENCES "record"."resource"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."template_setting" ADD CONSTRAINT "FK_8177ddd9c5f9485b5defa58b949" FOREIGN KEY ("template_id") REFERENCES "record"."template"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."template_setting" ADD CONSTRAINT "FK_02a80836f9941df42c41c9038bd" FOREIGN KEY ("resource_type_id") REFERENCES "record"."resource_type"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."resource" DROP COLUMN "isActive"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."resource" DROP COLUMN "file_path"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."resource" ADD "fileInfo" jsonb NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."resource" ADD "uploadedSuccessfully" boolean NOT NULL DEFAULT false`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."resource" ADD "is_current" boolean NOT NULL DEFAULT false`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."template_setting_value" DROP COLUMN "value"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."template_setting_value" ADD "value" jsonb`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."template_setting_value" ADD CONSTRAINT "UQ_b46f842455de6833b14dab5c398" UNIQUE ("template_setting_id", "unit_id")`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."template_setting" DROP CONSTRAINT "FK_02a80836f9941df42c41c9038bd"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."template_setting" DROP CONSTRAINT "FK_8177ddd9c5f9485b5defa58b949"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."template_setting_value" DROP CONSTRAINT "FK_34be0c2f9956017cc756a5019cf"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."template_setting_value" DROP CONSTRAINT "FK_b1d614b39921ada64964442236b"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."template_setting_value" DROP CONSTRAINT "FK_204fa418adeccdbdc23af9582b3"`,
		);
		await queryRunner.query(`DROP TABLE "record"."template_setting"`);
		await queryRunner.query(`DROP TABLE "record"."template_setting_value"`);
		await queryRunner.query(`DROP TABLE "record"."template"`);
		await queryRunner.query(
			`ALTER TABLE "record"."template_setting_value" DROP CONSTRAINT "UQ_b46f842455de6833b14dab5c398"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."template_setting_value" DROP COLUMN "value"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."template_setting_value" ADD "value" text`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."resource" DROP COLUMN "is_current"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."resource" DROP COLUMN "uploadedSuccessfully"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."resource" DROP COLUMN "fileInfo"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."resource" ADD "file_path" text NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."resource" ADD "isActive" boolean NOT NULL DEFAULT true`,
		);
	}
}
