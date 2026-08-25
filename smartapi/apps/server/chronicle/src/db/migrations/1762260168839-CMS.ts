import { MigrationInterface, QueryRunner } from "typeorm";

export class CMS1762260168839 implements MigrationInterface {
	name = "CMS1762260168839";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "chronicle"."staff" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "unit_id" uuid NOT NULL, "employee_id" uuid NOT NULL, "staff_type" character varying NOT NULL, "fileInfo" jsonb NOT NULL, "uploadedSuccessfully" boolean NOT NULL DEFAULT false, "is_current" boolean NOT NULL DEFAULT false, "message_title" jsonb NOT NULL, "message_content" jsonb NOT NULL, "is_active" boolean NOT NULL DEFAULT true, CONSTRAINT "REL_40490dddbd1095ad68ea36c6be" UNIQUE ("employee_id"), CONSTRAINT "PK_e4ee98bb552756c180aec1e854a" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "chronicle"."news_category" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "unit_id" uuid NOT NULL, "fileInfo" jsonb NOT NULL, "uploadedSuccessfully" boolean NOT NULL DEFAULT false, "isCurrent" boolean NOT NULL DEFAULT false, "news_category_title" jsonb NOT NULL, "color" text NOT NULL, "news_category_description" jsonb NOT NULL, "is_active" boolean NOT NULL DEFAULT true, "unit_Id" uuid, CONSTRAINT "PK_aac53a9364896452e463139e4a0" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "chronicle"."news" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "unit_id" uuid NOT NULL, "news_category_id" uuid NOT NULL, "fileInfo" jsonb NOT NULL, "uploadedSuccessfully" boolean NOT NULL DEFAULT false, "isCurrent" boolean NOT NULL DEFAULT false, "title" jsonb NOT NULL, "body" jsonb NOT NULL, "sub_title" jsonb NOT NULL, "is_active" boolean NOT NULL DEFAULT true, "is_featured" boolean NOT NULL DEFAULT false, "unit_Id" uuid, CONSTRAINT "PK_39a43dfcb6007180f04aff2357e" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "chronicle"."goal" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "unit_id" uuid NOT NULL, "fileInfo" jsonb NOT NULL, "uploadedSuccessfully" boolean NOT NULL DEFAULT false, "isCurrent" boolean NOT NULL DEFAULT false, "goal_title" jsonb NOT NULL, "goal_description" jsonb NOT NULL, "is_active" boolean NOT NULL DEFAULT true, "unit_Id" uuid, CONSTRAINT "PK_88c8e2b461b711336c836b1e130" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "chronicle"."vision" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "unit_id" uuid NOT NULL, "vision_title" jsonb, "vision_description" jsonb NOT NULL, "is_active" boolean NOT NULL DEFAULT true, "unit_Id" uuid, CONSTRAINT "PK_f0586a5bbafb886b09173b674be" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "chronicle"."theme" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "unit_id" uuid NOT NULL, "type" character varying NOT NULL, "value" character varying, "is_active" boolean NOT NULL DEFAULT true, "fileInfo" jsonb, "uploadedSuccessfully" boolean NOT NULL DEFAULT false, "is_current" boolean NOT NULL DEFAULT false, "unit_Id" uuid, CONSTRAINT "PK_c1934d0b4403bf10c1ab0c18166" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "chronicle"."social_media" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "unit_id" uuid NOT NULL, "type" character varying NOT NULL, "name" jsonb NOT NULL, "link" character varying NOT NULL, "is_active" boolean NOT NULL DEFAULT true, "unit_Id" uuid, CONSTRAINT "PK_54ac0fd97432069e7c9ab567f8b" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "chronicle"."contact_us" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "unit_id" uuid NOT NULL, "type" character varying NOT NULL, "name" jsonb, "value" character varying NOT NULL, "is_active" boolean NOT NULL DEFAULT true, "unit_Id" uuid, CONSTRAINT "PK_b61766a4d93470109266b976cfe" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."staff" ADD CONSTRAINT "FK_5763e95f7601505aabbb694a50a" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."staff" ADD CONSTRAINT "FK_40490dddbd1095ad68ea36c6be0" FOREIGN KEY ("employee_id") REFERENCES "iam"."employees"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."news_category" ADD CONSTRAINT "FK_6bd28a0273a7d89d514577c8c13" FOREIGN KEY ("unit_Id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."news" ADD CONSTRAINT "FK_f90d12a820800a57ac436806404" FOREIGN KEY ("unit_Id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."news" ADD CONSTRAINT "FK_6a93928e58e5e6f0a3a5ef3e2f2" FOREIGN KEY ("news_category_id") REFERENCES "chronicle"."news_category"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."goal" ADD CONSTRAINT "FK_b9bef26aadb5c719df2b340d7fe" FOREIGN KEY ("unit_Id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."vision" ADD CONSTRAINT "FK_375d34dd6e1472aa3ef36027e15" FOREIGN KEY ("unit_Id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."theme" ADD CONSTRAINT "FK_98e2ea5a2f405315dc3d4d896f7" FOREIGN KEY ("unit_Id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."social_media" ADD CONSTRAINT "FK_0d6b6a12ba666094f27fce13dec" FOREIGN KEY ("unit_Id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."contact_us" ADD CONSTRAINT "FK_426dab1d6ff6069e6f049d84117" FOREIGN KEY ("unit_Id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "chronicle"."contact_us" DROP CONSTRAINT "FK_426dab1d6ff6069e6f049d84117"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."social_media" DROP CONSTRAINT "FK_0d6b6a12ba666094f27fce13dec"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."theme" DROP CONSTRAINT "FK_98e2ea5a2f405315dc3d4d896f7"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."vision" DROP CONSTRAINT "FK_375d34dd6e1472aa3ef36027e15"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."goal" DROP CONSTRAINT "FK_b9bef26aadb5c719df2b340d7fe"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."news" DROP CONSTRAINT "FK_6a93928e58e5e6f0a3a5ef3e2f2"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."news" DROP CONSTRAINT "FK_f90d12a820800a57ac436806404"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."news_category" DROP CONSTRAINT "FK_6bd28a0273a7d89d514577c8c13"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."staff" DROP CONSTRAINT "FK_40490dddbd1095ad68ea36c6be0"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."staff" DROP CONSTRAINT "FK_5763e95f7601505aabbb694a50a"`,
		);
		await queryRunner.query(`DROP TABLE "chronicle"."contact_us"`);
		await queryRunner.query(`DROP TABLE "chronicle"."social_media"`);
		await queryRunner.query(`DROP TABLE "chronicle"."theme"`);
		await queryRunner.query(`DROP TABLE "chronicle"."vision"`);
		await queryRunner.query(`DROP TABLE "chronicle"."goal"`);
		await queryRunner.query(`DROP TABLE "chronicle"."news"`);
		await queryRunner.query(`DROP TABLE "chronicle"."news_category"`);
		await queryRunner.query(`DROP TABLE "chronicle"."staff"`);
	}
}
