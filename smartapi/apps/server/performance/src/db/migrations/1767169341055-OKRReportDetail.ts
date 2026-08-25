import { MigrationInterface, QueryRunner } from "typeorm";

export class OKRReportDetail1767169341055 implements MigrationInterface {
	name = "OKRReportDetail1767169341055";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."okr_report" DROP CONSTRAINT "FK_5692ee5de8b8d6c55127b543c62"`,
		);
		await queryRunner.query(
			`CREATE TABLE "performance"."okr_report_detail" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "amharic_created_at" character varying, "amharic_updated_at" character varying, "created_by_id" uuid, "updated_by_id" uuid, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "detail_task_id" uuid NOT NULL, "remarks" text, "report_id" uuid NOT NULL, CONSTRAINT "PK_7c9b8943adc1c592af776d5a8bc" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."okr_report" DROP COLUMN "detail_task_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."okr_report" DROP COLUMN "remarks"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."expectation" ADD "parent_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."okr_report" ADD "plan_year_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."detail_task" ADD "currentWeight" numeric(10,2) NOT NULL DEFAULT '0'`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."detail_task" ADD "currentWeightFromPlanYear" numeric(10,2) NOT NULL DEFAULT '0'`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."major_task" ADD "currentWeight" numeric(10,2) NOT NULL DEFAULT '0'`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."major_task" ADD "currentWeightFromPlanYear" numeric(10,2) NOT NULL DEFAULT '0'`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."goal" ADD "currentWeight" numeric(10,2) NOT NULL DEFAULT '0'`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."expectation" ALTER COLUMN "month" DROP NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."expectation" ALTER COLUMN "week" DROP NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."expectation" ALTER COLUMN "day" DROP NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."expectation" ALTER COLUMN "numberOfWeek" DROP NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."expectation" ADD CONSTRAINT "FK_e41863d8469c95ce5d90db2b97c" FOREIGN KEY ("parent_id") REFERENCES "performance"."expectation"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."okr_report" ADD CONSTRAINT "FK_3188136b9278b8506a2ba77a707" FOREIGN KEY ("plan_year_id") REFERENCES "performance"."plan_year"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."okr_report_detail" ADD CONSTRAINT "FK_3db49e6693753901f615d7ac08e" FOREIGN KEY ("created_by_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."okr_report_detail" ADD CONSTRAINT "FK_403e2b7b130e2328e05a5bd15e9" FOREIGN KEY ("updated_by_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."okr_report_detail" ADD CONSTRAINT "FK_2294b65dea551ac22de0d436041" FOREIGN KEY ("detail_task_id") REFERENCES "performance"."detail_task"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."okr_report_detail" ADD CONSTRAINT "FK_480ac1178ab854cec6454b6be3c" FOREIGN KEY ("report_id") REFERENCES "performance"."okr_report"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."okr_report_detail" DROP CONSTRAINT "FK_480ac1178ab854cec6454b6be3c"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."okr_report_detail" DROP CONSTRAINT "FK_2294b65dea551ac22de0d436041"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."okr_report_detail" DROP CONSTRAINT "FK_403e2b7b130e2328e05a5bd15e9"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."okr_report_detail" DROP CONSTRAINT "FK_3db49e6693753901f615d7ac08e"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."okr_report" DROP CONSTRAINT "FK_3188136b9278b8506a2ba77a707"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."expectation" DROP CONSTRAINT "FK_e41863d8469c95ce5d90db2b97c"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."expectation" ALTER COLUMN "numberOfWeek" SET NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."expectation" ALTER COLUMN "day" SET NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."expectation" ALTER COLUMN "week" SET NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."expectation" ALTER COLUMN "month" SET NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."goal" DROP COLUMN "currentWeight"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."major_task" DROP COLUMN "currentWeightFromPlanYear"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."major_task" DROP COLUMN "currentWeight"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."detail_task" DROP COLUMN "currentWeightFromPlanYear"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."detail_task" DROP COLUMN "currentWeight"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."okr_report" DROP COLUMN "plan_year_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."expectation" DROP COLUMN "parent_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."okr_report" ADD "remarks" text`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."okr_report" ADD "detail_task_id" uuid NOT NULL`,
		);
		await queryRunner.query(`DROP TABLE "performance"."okr_report_detail"`);
		await queryRunner.query(
			`ALTER TABLE "performance"."okr_report" ADD CONSTRAINT "FK_5692ee5de8b8d6c55127b543c62" FOREIGN KEY ("detail_task_id") REFERENCES "performance"."detail_task"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}
}
