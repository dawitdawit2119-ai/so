import { MigrationInterface, QueryRunner } from "typeorm";

export class Metabase1758097066143 implements MigrationInterface {
	name = "Metabase1758097066143";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "chronicle"."metabase_dashboard_parameters" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" text NOT NULL, "parameter_type" character varying NOT NULL, "date_filter_operator" character varying, "string_filter_operator" character varying, "number_filter_operator" character varying, "time_grouping_option" character varying, "is_array" boolean NOT NULL DEFAULT false, "options_api" text, "options_selected_field" text, "options_display_columns" text array, "value_options" jsonb, "metabase_dashboard_id" uuid NOT NULL, CONSTRAINT "PK_00f53373c5af15e0d7282698b80" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "chronicle"."metabase_dashboards" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" jsonb NOT NULL, "metabase_dashboard_number" integer NOT NULL, "description" jsonb, "permission_id" uuid NOT NULL, CONSTRAINT "PK_5b33ed2e95137f5ba79d8f5a216" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."metabase_dashboard_parameters" ADD CONSTRAINT "FK_852e3209d30e8f550b08b6c4842" FOREIGN KEY ("metabase_dashboard_id") REFERENCES "chronicle"."metabase_dashboards"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."metabase_dashboards" ADD CONSTRAINT "FK_7c15f63af947464de450eba48ab" FOREIGN KEY ("permission_id") REFERENCES "iam"."permissions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "chronicle"."metabase_dashboards" DROP CONSTRAINT "FK_7c15f63af947464de450eba48ab"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."metabase_dashboard_parameters" DROP CONSTRAINT "FK_852e3209d30e8f550b08b6c4842"`,
		);
		await queryRunner.query(`DROP TABLE "chronicle"."metabase_dashboards"`);
		await queryRunner.query(
			`DROP TABLE "chronicle"."metabase_dashboard_parameters"`,
		);
	}
}
