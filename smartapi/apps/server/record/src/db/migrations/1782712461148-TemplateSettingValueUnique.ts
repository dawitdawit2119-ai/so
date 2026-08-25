import { MigrationInterface, QueryRunner } from "typeorm";

export class TemplateSettingValueUnique1782712461148
	implements MigrationInterface
{
	name = "TemplateSettingValueUnique1782712461148";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`
			DELETE FROM "record"."template_setting_value" a
			USING "record"."template_setting_value" b
			WHERE a.id < b.id
				AND a.template_setting_id = b.template_setting_id
				AND a.unit_id IS NULL
				AND b.unit_id IS NULL
		`);

		await queryRunner.query(`
			DELETE FROM "record"."template_setting_value" a
			USING "record"."template_setting_value" b
			WHERE a.id < b.id
				AND a.template_setting_id = b.template_setting_id
				AND a.unit_id IS NOT NULL
				AND b.unit_id IS NOT NULL
				AND a.unit_id = b.unit_id
		`);

		await queryRunner.query(
			`ALTER TABLE "record"."template_setting_value" DROP CONSTRAINT IF EXISTS "UQ_b46f842455de6833b14dab5c398"`,
		);

		await queryRunner.query(`
			CREATE UNIQUE INDEX IF NOT EXISTS "UQ_template_setting_value_unit_override"
			ON "record"."template_setting_value" ("template_setting_id", "unit_id")
			WHERE "unit_id" IS NOT NULL
		`);

		await queryRunner.query(`
			CREATE UNIQUE INDEX IF NOT EXISTS "UQ_template_setting_value_global_default"
			ON "record"."template_setting_value" ("template_setting_id")
			WHERE "unit_id" IS NULL
		`);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`DROP INDEX IF EXISTS "record"."UQ_template_setting_value_global_default"`,
		);
		await queryRunner.query(
			`DROP INDEX IF EXISTS "record"."UQ_template_setting_value_unit_override"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."template_setting_value" ADD CONSTRAINT "UQ_b46f842455de6833b14dab5c398" UNIQUE ("template_setting_id", "unit_id")`,
		);
	}
}
