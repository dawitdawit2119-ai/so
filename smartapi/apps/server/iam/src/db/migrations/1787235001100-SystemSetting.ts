import { MigrationInterface, QueryRunner } from "typeorm";

export class SystemSetting1787235001100 implements MigrationInterface {
	name = "SystemSetting1787235001100";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "iam"."system_settings" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "key" character varying NOT NULL, "display_name" character varying NOT NULL, "type" character varying NOT NULL DEFAULT 'value', "value" character varying, "metadata" jsonb, CONSTRAINT "PK_system_settings_id" PRIMARY KEY ("id"))`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`DROP TABLE "iam"."system_settings"`);
	}
}
