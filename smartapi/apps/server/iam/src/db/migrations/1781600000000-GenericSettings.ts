import { MigrationInterface, QueryRunner } from "typeorm";

export class GenericSettings1781600000000 implements MigrationInterface {
	name = "GenericSettings1781600000000";

	public async up(queryRunner: QueryRunner): Promise<void> {
		// organization_settings: branding singleton -> generic key/value settings.
		// Existing branding rows cannot map to the new model, so clear them first
		// (the new key/display_name columns are NOT NULL).
		await queryRunner.query(`TRUNCATE TABLE "iam"."organization_settings"`);

		// Drop the OneToOne unique constraint so an organization can have many settings.
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_settings" DROP CONSTRAINT "REL_5fbdacce9bdcb454877d068e35"`,
		);

		// Drop the branding columns.
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_settings"
				DROP COLUMN "logo_file",
				DROP COLUMN "favicon_file",
				DROP COLUMN "login_background_file",
				DROP COLUMN "stamp_image_file",
				DROP COLUMN "custom_css_file",
				DROP COLUMN "primary_color",
				DROP COLUMN "secondary_color",
				DROP COLUMN "accent_color",
				DROP COLUMN "login_title",
				DROP COLUMN "login_subtitle",
				DROP COLUMN "sidebar_color",
				DROP COLUMN "header_color",
				DROP COLUMN "stamp_text",
				DROP COLUMN "footer_text",
				DROP COLUMN "support_email",
				DROP COLUMN "support_phone"`,
		);

		// Add the generic key/value columns.
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_settings"
				ADD "key" character varying NOT NULL,
				ADD "display_name" character varying NOT NULL,
				ADD "type" character varying NOT NULL DEFAULT 'value',
				ADD "value" character varying,
				ADD "metadata" jsonb`,
		);

		// unit_settings: new generic key/value settings scoped to a unit.
		await queryRunner.query(
			`CREATE TABLE "iam"."unit_settings" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "unit_id" uuid NOT NULL, "key" character varying NOT NULL, "display_name" character varying NOT NULL, "display_name_locale" jsonb, "type" character varying NOT NULL DEFAULT 'value', "value" character varying, "metadata" jsonb, CONSTRAINT "PK_unit_settings" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_settings" ADD CONSTRAINT "FK_unit_settings_unit_id" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		// Drop unit_settings.
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_settings" DROP CONSTRAINT "FK_unit_settings_unit_id"`,
		);
		await queryRunner.query(`DROP TABLE "iam"."unit_settings"`);

		// Revert organization_settings to the branding singleton shape.
		await queryRunner.query(`TRUNCATE TABLE "iam"."organization_settings"`);
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_settings"
				DROP COLUMN "key",
				DROP COLUMN "display_name",
				DROP COLUMN "type",
				DROP COLUMN "value",
				DROP COLUMN "metadata"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_settings"
				ADD "logo_file" jsonb,
				ADD "favicon_file" jsonb,
				ADD "login_background_file" jsonb,
				ADD "stamp_image_file" jsonb,
				ADD "custom_css_file" jsonb,
				ADD "primary_color" character varying,
				ADD "secondary_color" character varying,
				ADD "accent_color" character varying,
				ADD "login_title" character varying,
				ADD "login_subtitle" character varying,
				ADD "sidebar_color" character varying,
				ADD "header_color" character varying,
				ADD "stamp_text" character varying,
				ADD "footer_text" character varying,
				ADD "support_email" character varying,
				ADD "support_phone" character varying`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_settings" ADD CONSTRAINT "REL_5fbdacce9bdcb454877d068e35" UNIQUE ("organization_id")`,
		);
	}
}
