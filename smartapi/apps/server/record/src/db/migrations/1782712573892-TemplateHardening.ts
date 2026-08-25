import { MigrationInterface, QueryRunner } from "typeorm";

export class TemplateHardening1782712573892 implements MigrationInterface {
	name = "TemplateHardening1782712573892";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`
			CREATE TABLE "record"."template_setting_value_history" (
				"created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
				"updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(),
				"amharic_created_at" character varying,
				"amharic_updated_at" character varying,
				"id" uuid NOT NULL DEFAULT uuid_generate_v4(),
				"template_setting_value_id" uuid,
				"template_setting_id" uuid NOT NULL,
				"unit_id" uuid,
				"value" jsonb,
				"resource_id" uuid,
				"changed_by" uuid NOT NULL,
				"change_type" character varying NOT NULL,
				CONSTRAINT "PK_template_setting_value_history" PRIMARY KEY ("id")
			)
		`);
		await queryRunner.query(`
			CREATE INDEX "IDX_template_setting_value_history_lookup"
			ON "record"."template_setting_value_history" ("template_setting_id", "unit_id", "created_at" DESC)
		`);
		await queryRunner.query(`
			ALTER TABLE "record"."template_setting_value_history"
			ADD CONSTRAINT "FK_template_setting_value_history_value"
			FOREIGN KEY ("template_setting_value_id")
			REFERENCES "record"."template_setting_value"("id")
			ON DELETE SET NULL ON UPDATE NO ACTION
		`);
		await queryRunner.query(`
			ALTER TABLE "record"."template_setting_value_history"
			ADD CONSTRAINT "FK_template_setting_value_history_setting"
			FOREIGN KEY ("template_setting_id")
			REFERENCES "record"."template_setting"("id")
			ON DELETE CASCADE ON UPDATE NO ACTION
		`);

		await queryRunner.query(`
			CREATE TABLE "record"."template_config_snapshot" (
				"created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
				"updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(),
				"amharic_created_at" character varying,
				"amharic_updated_at" character varying,
				"id" uuid NOT NULL DEFAULT uuid_generate_v4(),
				"template_id" uuid NOT NULL,
				"unit_id" uuid,
				"version" integer NOT NULL,
				"config" jsonb NOT NULL,
				"published_by" uuid NOT NULL,
				"published_at" TIMESTAMP WITH TIME ZONE NOT NULL,
				CONSTRAINT "PK_template_config_snapshot" PRIMARY KEY ("id")
			)
		`);
		await queryRunner.query(`
			CREATE INDEX "IDX_template_config_snapshot_lookup"
			ON "record"."template_config_snapshot" ("template_id", "unit_id", "version" DESC)
		`);
		await queryRunner.query(`
			ALTER TABLE "record"."template_config_snapshot"
			ADD CONSTRAINT "FK_template_config_snapshot_template"
			FOREIGN KEY ("template_id")
			REFERENCES "record"."template"("id")
			ON DELETE CASCADE ON UPDATE NO ACTION
		`);
		await queryRunner.query(`
			ALTER TABLE "record"."template_config_snapshot"
			ADD CONSTRAINT "FK_template_config_snapshot_unit"
			FOREIGN KEY ("unit_id")
			REFERENCES "iam"."units"("id")
			ON DELETE CASCADE ON UPDATE NO ACTION
		`);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."template_config_snapshot" DROP CONSTRAINT "FK_template_config_snapshot_unit"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."template_config_snapshot" DROP CONSTRAINT "FK_template_config_snapshot_template"`,
		);
		await queryRunner.query(
			`DROP INDEX "record"."IDX_template_config_snapshot_lookup"`,
		);
		await queryRunner.query(`DROP TABLE "record"."template_config_snapshot"`);

		await queryRunner.query(
			`ALTER TABLE "record"."template_setting_value_history" DROP CONSTRAINT "FK_template_setting_value_history_setting"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."template_setting_value_history" DROP CONSTRAINT "FK_template_setting_value_history_value"`,
		);
		await queryRunner.query(
			`DROP INDEX "record"."IDX_template_setting_value_history_lookup"`,
		);
		await queryRunner.query(
			`DROP TABLE "record"."template_setting_value_history"`,
		);
	}
}
