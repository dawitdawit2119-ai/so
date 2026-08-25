import { MigrationInterface, QueryRunner } from "typeorm";

export class Init1763399830740 implements MigrationInterface {
	name = "Init1763399830740";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "performance"."service_categories" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "amharic_created_at" character varying, "amharic_updated_at" character varying, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "slug" character varying NOT NULL, "name" jsonb NOT NULL, "description" jsonb, "unit_id" uuid NOT NULL, CONSTRAINT "UQ_faadcda831a9416f86045d9f970" UNIQUE ("slug", "unit_id"), CONSTRAINT "PK_fe4da5476c4ffe5aa2d3524ae68" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "performance"."working_days" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "amharic_created_at" character varying, "amharic_updated_at" character varying, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "slug" character varying NOT NULL, CONSTRAINT "UQ_0c02900a37f2bf300e14645d145" UNIQUE ("slug"), CONSTRAINT "PK_9b0a68a546ae4e1e9602ef3d347" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "performance"."feedbacks" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "amharic_created_at" character varying, "amharic_updated_at" character varying, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "execution_id" uuid NOT NULL, "name" jsonb NOT NULL, "comment" character varying, "grade" integer NOT NULL, CONSTRAINT "CHK_1cd3c01631e4ba35dbde909f33" CHECK ("grade" >= 1 AND "grade" <= 10), CONSTRAINT "PK_79affc530fdd838a9f1e0cc30be" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "performance"."executions" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "amharic_created_at" character varying, "amharic_updated_at" character varying, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "queue_id" uuid NOT NULL, "parent_execution_id" uuid, "employee_plan_id" uuid NOT NULL, "start_date" TIMESTAMP WITH TIME ZONE NOT NULL, "end_date" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_703e64e0ef651986191844b7b8b" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "performance"."queues" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "amharic_created_at" character varying, "amharic_updated_at" character varying, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "position_in_queue" integer NOT NULL DEFAULT '1', "working_day_id" uuid NOT NULL, "customer_name" jsonb, "customer_phone" character varying, "service_id" uuid NOT NULL, CONSTRAINT "PK_d966f9eb39a9396658387071bb3" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "performance"."services" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "amharic_created_at" character varying, "amharic_updated_at" character varying, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "slug" character varying NOT NULL, "name" jsonb NOT NULL, "description" jsonb, "unit_id" uuid NOT NULL, "service_category_id" uuid NOT NULL, CONSTRAINT "UQ_02cf0d0f46e11d22d952f623670" UNIQUE ("slug"), CONSTRAINT "UQ_6e1bf79d21196bb979027c9f662" UNIQUE ("slug", "unit_id"), CONSTRAINT "PK_ba2d347a3168a296416c6c5ccb2" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "performance"."position_services" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "amharic_created_at" character varying, "amharic_updated_at" character varying, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "position_id" uuid NOT NULL, "service_id" uuid NOT NULL, CONSTRAINT "PK_f4aca395fb311cc9405ffa6d278" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "performance"."plans" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "amharic_created_at" character varying, "amharic_updated_at" character varying, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" jsonb NOT NULL, "description" jsonb, "calendar_year" integer NOT NULL, "start_date" date NOT NULL, "end_date" date NOT NULL, "position_id" uuid NOT NULL, "unit_id" uuid NOT NULL, CONSTRAINT "PK_3720521a81c7c24fe9b7202ba61" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "performance"."employee_plans" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "amharic_created_at" character varying, "amharic_updated_at" character varying, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "start_date" TIMESTAMP WITH TIME ZONE NOT NULL, "end_date" TIMESTAMP WITH TIME ZONE, "employee_position_id" uuid NOT NULL, "position_service_id" uuid NOT NULL, "plan_id" uuid NOT NULL, CONSTRAINT "PK_a95787d4871529c33fe9023c1d8" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."service_categories" ADD CONSTRAINT "FK_cad9731eb46fc2d0dcc55de5c5d" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."feedbacks" ADD CONSTRAINT "FK_57291d011d4484ad5dad3f94d5a" FOREIGN KEY ("execution_id") REFERENCES "performance"."executions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" ADD CONSTRAINT "FK_32a4426d00ed98aa86e7d57116c" FOREIGN KEY ("queue_id") REFERENCES "performance"."queues"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" ADD CONSTRAINT "FK_6bcba1a732e88900997f8bc3b11" FOREIGN KEY ("parent_execution_id") REFERENCES "performance"."executions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" ADD CONSTRAINT "FK_e5f64f2edd7511fc1d8fc7ad73f" FOREIGN KEY ("employee_plan_id") REFERENCES "performance"."employee_plans"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" ADD CONSTRAINT "FK_536fafe453e9c7f0baf2217e407" FOREIGN KEY ("working_day_id") REFERENCES "performance"."working_days"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" ADD CONSTRAINT "FK_b669b194265697140d2c9ed25ae" FOREIGN KEY ("service_id") REFERENCES "performance"."services"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."services" ADD CONSTRAINT "FK_a1957082f253ec95c846ecfba74" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."services" ADD CONSTRAINT "FK_14851b54bbbbe691aa4c8184b32" FOREIGN KEY ("service_category_id") REFERENCES "performance"."service_categories"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."position_services" ADD CONSTRAINT "FK_5ebef3b57bc07f4df5a90ae8efc" FOREIGN KEY ("position_id") REFERENCES "iam"."positions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."position_services" ADD CONSTRAINT "FK_6e1eded8c92051f4de4ffc53d01" FOREIGN KEY ("service_id") REFERENCES "performance"."services"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD CONSTRAINT "FK_f7f0bda1935c5bc88afacc7c614" FOREIGN KEY ("position_id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD CONSTRAINT "FK_ec86cbe8fc80769fec01fedbe22" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" ADD CONSTRAINT "FK_061db204f6599a1358aad66777b" FOREIGN KEY ("employee_position_id") REFERENCES "iam"."employee_positions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" ADD CONSTRAINT "FK_396a23a00904cef13dd01582435" FOREIGN KEY ("position_service_id") REFERENCES "performance"."position_services"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" ADD CONSTRAINT "FK_d16d80a5919b3c49e10cbb1f20d" FOREIGN KEY ("plan_id") REFERENCES "performance"."plans"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" DROP CONSTRAINT "FK_d16d80a5919b3c49e10cbb1f20d"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" DROP CONSTRAINT "FK_396a23a00904cef13dd01582435"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" DROP CONSTRAINT "FK_061db204f6599a1358aad66777b"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP CONSTRAINT "FK_ec86cbe8fc80769fec01fedbe22"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP CONSTRAINT "FK_f7f0bda1935c5bc88afacc7c614"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."position_services" DROP CONSTRAINT "FK_6e1eded8c92051f4de4ffc53d01"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."position_services" DROP CONSTRAINT "FK_5ebef3b57bc07f4df5a90ae8efc"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."services" DROP CONSTRAINT "FK_14851b54bbbbe691aa4c8184b32"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."services" DROP CONSTRAINT "FK_a1957082f253ec95c846ecfba74"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" DROP CONSTRAINT "FK_b669b194265697140d2c9ed25ae"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" DROP CONSTRAINT "FK_536fafe453e9c7f0baf2217e407"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" DROP CONSTRAINT "FK_e5f64f2edd7511fc1d8fc7ad73f"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" DROP CONSTRAINT "FK_6bcba1a732e88900997f8bc3b11"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" DROP CONSTRAINT "FK_32a4426d00ed98aa86e7d57116c"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."feedbacks" DROP CONSTRAINT "FK_57291d011d4484ad5dad3f94d5a"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."service_categories" DROP CONSTRAINT "FK_cad9731eb46fc2d0dcc55de5c5d"`,
		);
		await queryRunner.query(`DROP TABLE "performance"."employee_plans"`);
		await queryRunner.query(`DROP TABLE "performance"."plans"`);
		await queryRunner.query(`DROP TABLE "performance"."position_services"`);
		await queryRunner.query(`DROP TABLE "performance"."services"`);
		await queryRunner.query(`DROP TABLE "performance"."queues"`);
		await queryRunner.query(`DROP TABLE "performance"."executions"`);
		await queryRunner.query(`DROP TABLE "performance"."feedbacks"`);
		await queryRunner.query(`DROP TABLE "performance"."working_days"`);
		await queryRunner.query(`DROP TABLE "performance"."service_categories"`);
	}
}
