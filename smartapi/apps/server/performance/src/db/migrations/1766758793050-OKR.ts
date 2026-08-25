import { MigrationInterface, QueryRunner } from "typeorm";

export class OKR1766758793050 implements MigrationInterface {
	name = "OKR1766758793050";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`DROP INDEX "performance"."IDX_plan_monthly_unique"`,
		);
		await queryRunner.query(
			`DROP INDEX "performance"."IDX_plan_quarterly_unique"`,
		);
		await queryRunner.query(`DROP INDEX "performance"."IDX_plan_year_unique"`);
		await queryRunner.query(
			`ALTER TABLE "performance"."feedbacks" DROP CONSTRAINT "CHK_1cd3c01631e4ba35dbde909f33"`,
		);
		await queryRunner.query(
			`CREATE TABLE "performance"."goal_participant" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "amharic_created_at" character varying, "amharic_updated_at" character varying, "created_by_id" uuid, "updated_by_id" uuid, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "goal_id" uuid NOT NULL, "position_id" uuid NOT NULL, CONSTRAINT "PK_ba1a7df3b0d2535f0122eb0e95e" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "performance"."major_task_participant" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "amharic_created_at" character varying, "amharic_updated_at" character varying, "created_by_id" uuid, "updated_by_id" uuid, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "major_task_id" uuid NOT NULL, "position_id" uuid NOT NULL, CONSTRAINT "PK_dd17d7b63b70a802a89514320e8" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "performance"."detail_task_participant" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "amharic_created_at" character varying, "amharic_updated_at" character varying, "created_by_id" uuid, "updated_by_id" uuid, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "detail_task_id" uuid NOT NULL, "employee_position_id" uuid NOT NULL, CONSTRAINT "PK_41a6774e0df7957584073f21d74" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "performance"."achievement" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "amharic_created_at" character varying, "amharic_updated_at" character varying, "created_by_id" uuid, "updated_by_id" uuid, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "detail_task_id" uuid NOT NULL, "expectation_id" uuid NOT NULL, "employee_position_id" uuid NOT NULL, "value" numeric NOT NULL, "remark" text, CONSTRAINT "PK_441339f40e8ce717525a381671e" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "performance"."expectation" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "amharic_created_at" character varying, "amharic_updated_at" character varying, "created_by_id" uuid, "updated_by_id" uuid, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "detail_task_id" uuid NOT NULL, "timeframe" character varying NOT NULL, "year" integer NOT NULL, "month" integer NOT NULL, "week" integer NOT NULL, "day" integer NOT NULL, "numberOfWeek" integer NOT NULL, "start_date" TIMESTAMP WITH TIME ZONE NOT NULL, "amharic_start_date" character varying NOT NULL, "end_date" TIMESTAMP WITH TIME ZONE NOT NULL, "amharic_end_date" character varying NOT NULL, "expectedValue" numeric NOT NULL, "currentValue" numeric NOT NULL, CONSTRAINT "PK_97e96c77c690d4afb9253b15e3d" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "performance"."okr_report" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "amharic_created_at" character varying, "amharic_updated_at" character varying, "created_by_id" uuid, "updated_by_id" uuid, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "detail_task_id" uuid NOT NULL, "employee_position_id" uuid NOT NULL, "timeframe" character varying NOT NULL, "remarks" text, "year" integer, "month" integer, "week" integer, "start_date" TIMESTAMP WITH TIME ZONE NOT NULL, "amharic_start_date" character varying NOT NULL, "end_date" TIMESTAMP WITH TIME ZONE NOT NULL, "amharic_end_date" character varying NOT NULL, CONSTRAINT "PK_23281a849414a951c3ae6cbfeed" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "performance"."detail_task" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "amharic_created_at" character varying, "amharic_updated_at" character varying, "created_by_id" uuid, "updated_by_id" uuid, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" jsonb NOT NULL, "description" jsonb, "major_task_id" uuid NOT NULL, "weight" numeric NOT NULL, "weightFromPlanYear" numeric NOT NULL, "measuredBy" character varying NOT NULL, CONSTRAINT "PK_43795968cbfeaaa2b8d8b689090" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "performance"."major_task" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "amharic_created_at" character varying, "amharic_updated_at" character varying, "created_by_id" uuid, "updated_by_id" uuid, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" jsonb NOT NULL, "description" jsonb, "goal_id" uuid NOT NULL, "weight" numeric NOT NULL, "weightFromPlanYear" numeric NOT NULL, CONSTRAINT "PK_96d03dfd17226c24bf2d0f24983" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "performance"."goal" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "amharic_created_at" character varying, "amharic_updated_at" character varying, "created_by_id" uuid, "updated_by_id" uuid, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" jsonb NOT NULL, "description" jsonb, "plan_year_id" uuid NOT NULL, "position_id" uuid NOT NULL, "weight" numeric NOT NULL, CONSTRAINT "PK_88c8e2b461b711336c836b1e130" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD "unit_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" ADD "unit_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plan_year" DROP CONSTRAINT "UQ_9e6a9e894367db16ecdc8ac7574"`,
		);
		await queryRunner.query(
			`CREATE UNIQUE INDEX "IDX_plan_monthly_unique" ON "performance"."plans" ("parent_plan_id", "position_id", "employee_position_id", "plan_team_id", "year", "quarter", "month") WHERE "timeframe" = 'monthly'`,
		);
		await queryRunner.query(
			`CREATE UNIQUE INDEX "IDX_plan_quarterly_unique" ON "performance"."plans" ("parent_plan_id", "position_id", "employee_position_id", "plan_team_id", "year", "quarter") WHERE "timeframe" = 'quarterly'`,
		);
		await queryRunner.query(
			`CREATE UNIQUE INDEX "IDX_plan_year_unique" ON "performance"."plans" ("parent_plan_id", "position_id", "employee_position_id", "plan_team_id", "year") WHERE "timeframe" = 'yearly'`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."feedbacks" ADD CONSTRAINT "CHK_65f22806a6b35e9fec1cb23485" CHECK ("grade" >= 1 AND "grade" <= 5)`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plan_year" ADD CONSTRAINT "UQ_6164f49a74266f0425aaefde33f" UNIQUE ("year", "organization_id")`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."goal_participant" ADD CONSTRAINT "FK_9e92a1a46b1902d736abe962747" FOREIGN KEY ("created_by_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."goal_participant" ADD CONSTRAINT "FK_e6ac81ee65ecc7b1e4f4d1bd6ca" FOREIGN KEY ("updated_by_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."goal_participant" ADD CONSTRAINT "FK_7dcfe20593e56e2ebe116a2a781" FOREIGN KEY ("goal_id") REFERENCES "performance"."goal"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."goal_participant" ADD CONSTRAINT "FK_b791066f19c493bab44d41eb144" FOREIGN KEY ("position_id") REFERENCES "iam"."positions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."major_task_participant" ADD CONSTRAINT "FK_9e1aaf65348715abd26d0b87760" FOREIGN KEY ("created_by_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."major_task_participant" ADD CONSTRAINT "FK_5053efebd457adf55c2368d391a" FOREIGN KEY ("updated_by_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."major_task_participant" ADD CONSTRAINT "FK_b085388dbe8244b539a8b540a7b" FOREIGN KEY ("major_task_id") REFERENCES "performance"."major_task"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."major_task_participant" ADD CONSTRAINT "FK_590bbc3bbdc84ff27256f536a5b" FOREIGN KEY ("position_id") REFERENCES "iam"."positions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."detail_task_participant" ADD CONSTRAINT "FK_9f0583461c60f6022d5281f8e10" FOREIGN KEY ("created_by_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."detail_task_participant" ADD CONSTRAINT "FK_325775270b2f668917378ed2384" FOREIGN KEY ("updated_by_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."detail_task_participant" ADD CONSTRAINT "FK_b91a593492edd5524ab69602066" FOREIGN KEY ("detail_task_id") REFERENCES "performance"."detail_task"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."detail_task_participant" ADD CONSTRAINT "FK_26eb96fd53ac7582e360fbfce38" FOREIGN KEY ("employee_position_id") REFERENCES "iam"."employee_positions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."achievement" ADD CONSTRAINT "FK_8d9b35a5a55ca6f055ae96ba560" FOREIGN KEY ("created_by_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."achievement" ADD CONSTRAINT "FK_3e30c2c0bd31dd99aae03100d1d" FOREIGN KEY ("updated_by_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."achievement" ADD CONSTRAINT "FK_87bc60f16aeabecfaabe1760726" FOREIGN KEY ("detail_task_id") REFERENCES "performance"."detail_task"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."achievement" ADD CONSTRAINT "FK_179354441f793dd282298ac642d" FOREIGN KEY ("expectation_id") REFERENCES "performance"."expectation"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."achievement" ADD CONSTRAINT "FK_1e4b1c4fc6411a19abe31034fb3" FOREIGN KEY ("employee_position_id") REFERENCES "iam"."employee_positions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."expectation" ADD CONSTRAINT "FK_a39713331c05d324d86505dd09a" FOREIGN KEY ("created_by_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."expectation" ADD CONSTRAINT "FK_8c33baf21d9cc05c28381777198" FOREIGN KEY ("updated_by_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."expectation" ADD CONSTRAINT "FK_8856bf044cd20adc6257d47c3ac" FOREIGN KEY ("detail_task_id") REFERENCES "performance"."detail_task"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."okr_report" ADD CONSTRAINT "FK_ef68325bb23dfa5355a049cea2d" FOREIGN KEY ("created_by_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."okr_report" ADD CONSTRAINT "FK_8592a7683850a47987388565c9f" FOREIGN KEY ("updated_by_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."okr_report" ADD CONSTRAINT "FK_5692ee5de8b8d6c55127b543c62" FOREIGN KEY ("detail_task_id") REFERENCES "performance"."detail_task"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."okr_report" ADD CONSTRAINT "FK_1f913c21b3a67d2abf39d678fd3" FOREIGN KEY ("employee_position_id") REFERENCES "iam"."employee_positions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."detail_task" ADD CONSTRAINT "FK_90de80a7d68721211ba61691d0a" FOREIGN KEY ("created_by_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."detail_task" ADD CONSTRAINT "FK_b0aaa684c4cd54465237b81419b" FOREIGN KEY ("updated_by_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."detail_task" ADD CONSTRAINT "FK_dc6bc8150f6a29e47a018318744" FOREIGN KEY ("major_task_id") REFERENCES "performance"."major_task"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."major_task" ADD CONSTRAINT "FK_0d24ca8bcafef43478f9f02e41e" FOREIGN KEY ("created_by_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."major_task" ADD CONSTRAINT "FK_38233fd4e22008caa049c27d167" FOREIGN KEY ("updated_by_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."major_task" ADD CONSTRAINT "FK_de0a1a1fb532faf1e1eac3f1b1b" FOREIGN KEY ("goal_id") REFERENCES "performance"."goal"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."goal" ADD CONSTRAINT "FK_df11c203abc7425891da29b2244" FOREIGN KEY ("created_by_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."goal" ADD CONSTRAINT "FK_4fc242e4144c6c496877671073d" FOREIGN KEY ("updated_by_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."goal" ADD CONSTRAINT "FK_f15963393e643d124f1cd7298f3" FOREIGN KEY ("plan_year_id") REFERENCES "performance"."plan_year"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."goal" ADD CONSTRAINT "FK_c368199555bc5ad6a6f127624fd" FOREIGN KEY ("position_id") REFERENCES "iam"."positions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" ADD CONSTRAINT "FK_ec86cbe8fc80769fec01fedbe22" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" ADD CONSTRAINT "FK_86596ee150d2bcf849f8ef4aba0" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" DROP CONSTRAINT "FK_86596ee150d2bcf849f8ef4aba0"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP CONSTRAINT "FK_ec86cbe8fc80769fec01fedbe22"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."goal" DROP CONSTRAINT "FK_c368199555bc5ad6a6f127624fd"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."goal" DROP CONSTRAINT "FK_f15963393e643d124f1cd7298f3"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."goal" DROP CONSTRAINT "FK_4fc242e4144c6c496877671073d"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."goal" DROP CONSTRAINT "FK_df11c203abc7425891da29b2244"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."major_task" DROP CONSTRAINT "FK_de0a1a1fb532faf1e1eac3f1b1b"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."major_task" DROP CONSTRAINT "FK_38233fd4e22008caa049c27d167"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."major_task" DROP CONSTRAINT "FK_0d24ca8bcafef43478f9f02e41e"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."detail_task" DROP CONSTRAINT "FK_dc6bc8150f6a29e47a018318744"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."detail_task" DROP CONSTRAINT "FK_b0aaa684c4cd54465237b81419b"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."detail_task" DROP CONSTRAINT "FK_90de80a7d68721211ba61691d0a"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."okr_report" DROP CONSTRAINT "FK_1f913c21b3a67d2abf39d678fd3"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."okr_report" DROP CONSTRAINT "FK_5692ee5de8b8d6c55127b543c62"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."okr_report" DROP CONSTRAINT "FK_8592a7683850a47987388565c9f"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."okr_report" DROP CONSTRAINT "FK_ef68325bb23dfa5355a049cea2d"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."expectation" DROP CONSTRAINT "FK_8856bf044cd20adc6257d47c3ac"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."expectation" DROP CONSTRAINT "FK_8c33baf21d9cc05c28381777198"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."expectation" DROP CONSTRAINT "FK_a39713331c05d324d86505dd09a"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."achievement" DROP CONSTRAINT "FK_1e4b1c4fc6411a19abe31034fb3"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."achievement" DROP CONSTRAINT "FK_179354441f793dd282298ac642d"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."achievement" DROP CONSTRAINT "FK_87bc60f16aeabecfaabe1760726"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."achievement" DROP CONSTRAINT "FK_3e30c2c0bd31dd99aae03100d1d"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."achievement" DROP CONSTRAINT "FK_8d9b35a5a55ca6f055ae96ba560"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."detail_task_participant" DROP CONSTRAINT "FK_26eb96fd53ac7582e360fbfce38"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."detail_task_participant" DROP CONSTRAINT "FK_b91a593492edd5524ab69602066"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."detail_task_participant" DROP CONSTRAINT "FK_325775270b2f668917378ed2384"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."detail_task_participant" DROP CONSTRAINT "FK_9f0583461c60f6022d5281f8e10"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."major_task_participant" DROP CONSTRAINT "FK_590bbc3bbdc84ff27256f536a5b"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."major_task_participant" DROP CONSTRAINT "FK_b085388dbe8244b539a8b540a7b"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."major_task_participant" DROP CONSTRAINT "FK_5053efebd457adf55c2368d391a"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."major_task_participant" DROP CONSTRAINT "FK_9e1aaf65348715abd26d0b87760"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."goal_participant" DROP CONSTRAINT "FK_b791066f19c493bab44d41eb144"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."goal_participant" DROP CONSTRAINT "FK_7dcfe20593e56e2ebe116a2a781"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."goal_participant" DROP CONSTRAINT "FK_e6ac81ee65ecc7b1e4f4d1bd6ca"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."goal_participant" DROP CONSTRAINT "FK_9e92a1a46b1902d736abe962747"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plan_year" DROP CONSTRAINT "UQ_6164f49a74266f0425aaefde33f"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."feedbacks" DROP CONSTRAINT "CHK_65f22806a6b35e9fec1cb23485"`,
		);
		await queryRunner.query(`DROP INDEX "performance"."IDX_plan_year_unique"`);
		await queryRunner.query(
			`DROP INDEX "performance"."IDX_plan_quarterly_unique"`,
		);
		await queryRunner.query(
			`DROP INDEX "performance"."IDX_plan_monthly_unique"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plan_year" ADD CONSTRAINT "UQ_9e6a9e894367db16ecdc8ac7574" UNIQUE ("year")`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."employee_plans" DROP COLUMN "unit_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."plans" DROP COLUMN "unit_id"`,
		);
		await queryRunner.query(`DROP TABLE "performance"."goal"`);
		await queryRunner.query(`DROP TABLE "performance"."major_task"`);
		await queryRunner.query(`DROP TABLE "performance"."detail_task"`);
		await queryRunner.query(`DROP TABLE "performance"."okr_report"`);
		await queryRunner.query(`DROP TABLE "performance"."expectation"`);
		await queryRunner.query(`DROP TABLE "performance"."achievement"`);
		await queryRunner.query(
			`DROP TABLE "performance"."detail_task_participant"`,
		);
		await queryRunner.query(
			`DROP TABLE "performance"."major_task_participant"`,
		);
		await queryRunner.query(`DROP TABLE "performance"."goal_participant"`);
		await queryRunner.query(
			`ALTER TABLE "performance"."feedbacks" ADD CONSTRAINT "CHK_1cd3c01631e4ba35dbde909f33" CHECK (((grade >= 1) AND (grade <= 10)))`,
		);
		await queryRunner.query(
			`CREATE UNIQUE INDEX "IDX_plan_year_unique" ON "performance"."plans" ("parent_plan_id", "year") WHERE ((timeframe)::text = 'yearly'::text)`,
		);
		await queryRunner.query(
			`CREATE UNIQUE INDEX "IDX_plan_quarterly_unique" ON "performance"."plans" ("parent_plan_id", "quarter", "year") WHERE ((timeframe)::text = 'quarterly'::text)`,
		);
		await queryRunner.query(
			`CREATE UNIQUE INDEX "IDX_plan_monthly_unique" ON "performance"."plans" ("month", "parent_plan_id", "quarter", "year") WHERE ((timeframe)::text = 'monthly'::text)`,
		);
	}
}
