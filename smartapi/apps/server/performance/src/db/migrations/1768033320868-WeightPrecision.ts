import { MigrationInterface, QueryRunner } from "typeorm";

export class WeightPrecision1768033320868 implements MigrationInterface {
	name = "WeightPrecision1768033320868";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."expectation" ALTER COLUMN "expectedValue" TYPE numeric(10,2)`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."expectation" ALTER COLUMN "expectedValue" SET DEFAULT '0'`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."expectation" ALTER COLUMN "currentValue" TYPE numeric(10,2)`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."expectation" ALTER COLUMN "currentValue" SET DEFAULT '0'`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."detail_task" ALTER COLUMN "weight" TYPE numeric(10,2)`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."detail_task" ALTER COLUMN "weight" SET DEFAULT '0'`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."detail_task" ALTER COLUMN "currentWeight" TYPE numeric(10,2)`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."detail_task" ALTER COLUMN "weightFromPlanYear" TYPE numeric(10,2)`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."detail_task" ALTER COLUMN "weightFromPlanYear" SET DEFAULT '0'`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."detail_task" ALTER COLUMN "currentWeightFromPlanYear" TYPE numeric(10,2)`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."major_task" ALTER COLUMN "weight" TYPE numeric(10,2)`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."major_task" ALTER COLUMN "weight" SET DEFAULT '0'`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."major_task" ALTER COLUMN "currentWeight" TYPE numeric(10,2)`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."major_task" ALTER COLUMN "weightFromPlanYear" TYPE numeric(10,2)`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."major_task" ALTER COLUMN "weightFromPlanYear" SET DEFAULT '0'`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."major_task" ALTER COLUMN "currentWeightFromPlanYear" TYPE numeric(10,2)`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."goal" ALTER COLUMN "weight" TYPE numeric(10,2)`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."goal" ALTER COLUMN "weight" SET DEFAULT '0'`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."goal" ALTER COLUMN "currentWeight" TYPE numeric(10,2)`,
		);
		await queryRunner.query(
			`CREATE TABLE "performance"."plan_year_report" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "amharic_created_at" character varying, "amharic_updated_at" character varying, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "planYearId" uuid NOT NULL, "positionId" uuid NOT NULL, "employeePositionId" uuid NOT NULL, "fileInfo" jsonb, CONSTRAINT "UQ_7fe39eb43d54e652018f341f666" UNIQUE ("planYearId", "positionId", "employeePositionId"), CONSTRAINT "PK_eaa01fc94e1758b4a94e6a53e39" PRIMARY KEY ("id"))`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."goal" ALTER COLUMN "currentWeight" TYPE numeric`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."goal" ALTER COLUMN "weight" DROP DEFAULT`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."goal" ALTER COLUMN "weight" TYPE numeric`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."major_task" ALTER COLUMN "currentWeightFromPlanYear" TYPE numeric`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."major_task" ALTER COLUMN "weightFromPlanYear" DROP DEFAULT`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."major_task" ALTER COLUMN "weightFromPlanYear" TYPE numeric`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."major_task" ALTER COLUMN "currentWeight" TYPE numeric`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."major_task" ALTER COLUMN "weight" DROP DEFAULT`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."major_task" ALTER COLUMN "weight" TYPE numeric`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."detail_task" ALTER COLUMN "currentWeightFromPlanYear" TYPE numeric`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."detail_task" ALTER COLUMN "weightFromPlanYear" DROP DEFAULT`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."detail_task" ALTER COLUMN "weightFromPlanYear" TYPE numeric`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."detail_task" ALTER COLUMN "currentWeight" TYPE numeric`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."detail_task" ALTER COLUMN "weight" DROP DEFAULT`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."detail_task" ALTER COLUMN "weight" TYPE numeric`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."expectation" ALTER COLUMN "currentValue" DROP DEFAULT`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."expectation" ALTER COLUMN "currentValue" TYPE numeric`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."expectation" ALTER COLUMN "expectedValue" DROP DEFAULT`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."expectation" ALTER COLUMN "expectedValue" TYPE numeric`,
		);
		await queryRunner.query(`DROP TABLE "performance"."plan_year_report"`);
	}
}
