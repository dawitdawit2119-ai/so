import { MigrationInterface, QueryRunner } from "typeorm";

export class OrgSetting1777455184374 implements MigrationInterface {
	name = "OrgSetting1777455184374";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "iam"."organization_settings" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "organization_id" uuid NOT NULL, "logo_file" jsonb, "favicon_file" jsonb, "login_background_file" jsonb, "stamp_image_file" jsonb, "custom_css_file" jsonb, "primary_color" character varying, "secondary_color" character varying, "accent_color" character varying, "login_title" character varying, "login_subtitle" character varying, "sidebar_color" character varying, "header_color" character varying, "stamp_text" character varying, "footer_text" character varying, "support_email" character varying, "support_phone" character varying, CONSTRAINT "REL_5fbdacce9bdcb454877d068e35" UNIQUE ("organization_id"), CONSTRAINT "PK_67a83a1c6256f927137c33ddd7e" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_settings" ADD CONSTRAINT "FK_5fbdacce9bdcb454877d068e355" FOREIGN KEY ("organization_id") REFERENCES "iam"."organizations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_settings" DROP CONSTRAINT "FK_5fbdacce9bdcb454877d068e355"`,
		);
		await queryRunner.query(`DROP TABLE "iam"."organization_settings"`);
	}
}
