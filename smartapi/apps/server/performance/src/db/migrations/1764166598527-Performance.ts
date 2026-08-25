import { MigrationInterface, QueryRunner } from "typeorm";

export class Performance1764166598527 implements MigrationInterface {
	name = "Performance1764166598527";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP CONSTRAINT "FK_8f2964f3a914566e2abac2c3f74"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP CONSTRAINT "FK_ec86cbe8fc80769fec01fedbe22"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."service_categories" DROP CONSTRAINT "FK_cad9731eb46fc2d0dcc55de5c5d"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."services" DROP CONSTRAINT "FK_a1957082f253ec95c846ecfba74"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" DROP CONSTRAINT "FK_536fafe453e9c7f0baf2217e407"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" DROP CONSTRAINT "FK_8d317fc75c03f30887d35dc1099"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" DROP CONSTRAINT "FK_396a23a00904cef13dd01582435"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."service_categories" DROP CONSTRAINT "UQ_faadcda831a9416f86045d9f970"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."services" DROP CONSTRAINT "UQ_6e1bf79d21196bb979027c9f662"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" DROP CONSTRAINT "UQ_26c21ef6a190bb598a8fb97ba3e"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."service_categories" RENAME COLUMN "unit_id" TO "organization_id"`,
		);
		await queryRunner.query(
			`CREATE TABLE "performance"."plan_year" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "amharic_created_at" character varying, "amharic_updated_at" character varying, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "year" integer NOT NULL, "name" jsonb NOT NULL, "description" jsonb, "start_date" TIMESTAMP WITH TIME ZONE NOT NULL, "amharic_start_date" character varying NOT NULL, "end_date" TIMESTAMP WITH TIME ZONE NOT NULL, "amharic_end_date" character varying NOT NULL, "organization_id" uuid NOT NULL, CONSTRAINT "PK_78f2e70f6abbfb52513d7a86302" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP COLUMN "calendar_year"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP COLUMN "unit_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP COLUMN "service_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP COLUMN "expected_quantity"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."services" DROP COLUMN "unit_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" DROP COLUMN "working_day_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" DROP COLUMN "service_category_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" DROP COLUMN "position_service_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD "plan_year_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD "year" integer`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD "quarter" integer`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD "month" integer`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD "week" integer`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD "day" integer`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD "weight" numeric`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD "initialGoal" numeric`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD "expectedGoal" numeric`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD "status" character varying NOT NULL DEFAULT 'draft'`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD "sent_date" TIMESTAMP WITH TIME ZONE`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD "amharic_sent_date" character varying`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD "accepted_date" TIMESTAMP WITH TIME ZONE`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD "amharic_accepted_date" character varying`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD "accepted_by_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD "timeframe" character varying NOT NULL DEFAULT 'yearly'`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD "amharic_start_date" character varying NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD "amharic_end_date" character varying NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."working_days" ADD "week_day" character varying NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."working_days" ADD "position_service_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."working_days" ADD "start_time" TIME NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."working_days" ADD "end_time" TIME NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."services" ADD "prefix" character varying`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."services" ADD CONSTRAINT "UQ_2c9c23101a39870840b9777fe5a" UNIQUE ("prefix")`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."services" ADD "organization_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" ADD "date" date NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" ADD "service_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" ADD "status" character varying NOT NULL DEFAULT 'STARTED'`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" ADD "amharic_start_date" character varying NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" ADD "amharic_end_date" character varying NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" ADD "service_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" ADD "timeframe" character varying NOT NULL DEFAULT 'weekly'`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" ADD "year" integer`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" ADD "week" integer`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP CONSTRAINT "FK_fec31105252dbfca71d5ba6e1e9"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ALTER COLUMN "created_by_id" DROP NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP COLUMN "start_date"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD "start_date" TIMESTAMP WITH TIME ZONE NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP COLUMN "end_date"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD "end_date" TIMESTAMP WITH TIME ZONE NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" ALTER COLUMN "end_date" SET NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."service_categories" ADD CONSTRAINT "UQ_e6c7cfbef2e1001617e47755d1c" UNIQUE ("slug", "organization_id")`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."position_services" ADD CONSTRAINT "UQ_72c039d896f8b58ac9633cde458" UNIQUE ("position_id", "service_id")`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."services" ADD CONSTRAINT "UQ_6676fdfac207d9f41098fadd74e" UNIQUE ("slug", "organization_id")`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" ADD CONSTRAINT "UQ_1db12f79d933fdcd378c0bb1df7" UNIQUE ("date", "position_in_queue", "unit_id", "service_id")`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plan_year" ADD CONSTRAINT "FK_4762b4803d3fbcfe086b1a61403" FOREIGN KEY ("organization_id") REFERENCES "iam"."organizations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD CONSTRAINT "FK_8226c098fe6eb630ed2fb630f1d" FOREIGN KEY ("plan_year_id") REFERENCES "performance"."plan_year"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD CONSTRAINT "FK_fec31105252dbfca71d5ba6e1e9" FOREIGN KEY ("created_by_id") REFERENCES "iam"."employee_positions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD CONSTRAINT "FK_c15b0f0b4208d6b7bc25bd4cbb8" FOREIGN KEY ("accepted_by_id") REFERENCES "iam"."employee_positions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."service_categories" ADD CONSTRAINT "FK_dc08442a10f623597eeee453fe2" FOREIGN KEY ("organization_id") REFERENCES "iam"."organizations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."working_days" ADD CONSTRAINT "FK_a5b032d310deb48e647b1418987" FOREIGN KEY ("position_service_id") REFERENCES "performance"."position_services"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."services" ADD CONSTRAINT "FK_119ca18c4d0caacb1763042521e" FOREIGN KEY ("organization_id") REFERENCES "iam"."organizations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" ADD CONSTRAINT "FK_b669b194265697140d2c9ed25ae" FOREIGN KEY ("service_id") REFERENCES "performance"."services"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" ADD CONSTRAINT "FK_5e65d89aa0f490628fffe4e6780" FOREIGN KEY ("service_id") REFERENCES "performance"."services"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" DROP CONSTRAINT "FK_5e65d89aa0f490628fffe4e6780"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" DROP CONSTRAINT "FK_b669b194265697140d2c9ed25ae"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."services" DROP CONSTRAINT "FK_119ca18c4d0caacb1763042521e"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."working_days" DROP CONSTRAINT "FK_a5b032d310deb48e647b1418987"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."service_categories" DROP CONSTRAINT "FK_dc08442a10f623597eeee453fe2"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP CONSTRAINT "FK_c15b0f0b4208d6b7bc25bd4cbb8"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP CONSTRAINT "FK_fec31105252dbfca71d5ba6e1e9"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP CONSTRAINT "FK_8226c098fe6eb630ed2fb630f1d"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plan_year" DROP CONSTRAINT "FK_4762b4803d3fbcfe086b1a61403"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" DROP CONSTRAINT "UQ_1db12f79d933fdcd378c0bb1df7"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."services" DROP CONSTRAINT "UQ_6676fdfac207d9f41098fadd74e"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."position_services" DROP CONSTRAINT "UQ_72c039d896f8b58ac9633cde458"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."service_categories" DROP CONSTRAINT "UQ_e6c7cfbef2e1001617e47755d1c"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" ALTER COLUMN "end_date" DROP NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP COLUMN "end_date"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD "end_date" date NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP COLUMN "start_date"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD "start_date" date NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ALTER COLUMN "created_by_id" SET NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD CONSTRAINT "FK_fec31105252dbfca71d5ba6e1e9" FOREIGN KEY ("created_by_id") REFERENCES "iam"."employee_positions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" DROP COLUMN "week"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" DROP COLUMN "year"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" DROP COLUMN "timeframe"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" DROP COLUMN "service_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" DROP COLUMN "amharic_end_date"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" DROP COLUMN "amharic_start_date"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."executions" DROP COLUMN "status"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" DROP COLUMN "service_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" DROP COLUMN "date"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."services" DROP COLUMN "organization_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."services" DROP CONSTRAINT "UQ_2c9c23101a39870840b9777fe5a"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."services" DROP COLUMN "prefix"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."working_days" DROP COLUMN "end_time"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."working_days" DROP COLUMN "start_time"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."working_days" DROP COLUMN "position_service_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."working_days" DROP COLUMN "week_day"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP COLUMN "amharic_end_date"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP COLUMN "amharic_start_date"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP COLUMN "timeframe"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP COLUMN "accepted_by_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP COLUMN "amharic_accepted_date"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP COLUMN "accepted_date"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP COLUMN "amharic_sent_date"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP COLUMN "sent_date"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP COLUMN "status"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP COLUMN "expectedGoal"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP COLUMN "initialGoal"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP COLUMN "weight"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP COLUMN "day"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP COLUMN "week"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP COLUMN "month"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP COLUMN "quarter"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP COLUMN "year"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP COLUMN "plan_year_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" ADD "position_service_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" ADD "service_category_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" ADD "working_day_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."services" ADD "unit_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD "expected_quantity" numeric NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD "service_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD "unit_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD "calendar_year" integer NOT NULL`,
		);
		await queryRunner.query(`DROP TABLE "performance"."plan_year"`);
		await queryRunner.query(
			`ALTER TABLE "performance"."service_categories" RENAME COLUMN "organization_id" TO "unit_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" ADD CONSTRAINT "UQ_26c21ef6a190bb598a8fb97ba3e" UNIQUE ("position_in_queue", "working_day_id", "unit_id")`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."services" ADD CONSTRAINT "UQ_6e1bf79d21196bb979027c9f662" UNIQUE ("slug", "unit_id")`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."service_categories" ADD CONSTRAINT "UQ_faadcda831a9416f86045d9f970" UNIQUE ("slug", "unit_id")`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" ADD CONSTRAINT "FK_396a23a00904cef13dd01582435" FOREIGN KEY ("position_service_id") REFERENCES "performance"."position_services"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" ADD CONSTRAINT "FK_8d317fc75c03f30887d35dc1099" FOREIGN KEY ("service_category_id") REFERENCES "performance"."service_categories"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."queues" ADD CONSTRAINT "FK_536fafe453e9c7f0baf2217e407" FOREIGN KEY ("working_day_id") REFERENCES "performance"."working_days"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."services" ADD CONSTRAINT "FK_a1957082f253ec95c846ecfba74" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."service_categories" ADD CONSTRAINT "FK_cad9731eb46fc2d0dcc55de5c5d" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD CONSTRAINT "FK_ec86cbe8fc80769fec01fedbe22" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD CONSTRAINT "FK_8f2964f3a914566e2abac2c3f74" FOREIGN KEY ("service_id") REFERENCES "performance"."services"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}
}
