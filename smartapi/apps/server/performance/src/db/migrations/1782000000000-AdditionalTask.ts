import { MigrationInterface, QueryRunner } from "typeorm";

export class AdditionalTask1782000000000 implements MigrationInterface {
	name = "AdditionalTask1782000000000";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "performance"."additional_task" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "amharic_created_at" character varying, "amharic_updated_at" character varying, "created_by_id" uuid, "updated_by_id" uuid, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" jsonb NOT NULL, "description" jsonb, "plan_year_id" uuid NOT NULL, "weight" numeric(10,2) NOT NULL DEFAULT '0', "time_span" character varying NOT NULL, CONSTRAINT "PK_additional_task" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "performance"."additional_task_participant" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "amharic_created_at" character varying, "amharic_updated_at" character varying, "created_by_id" uuid, "updated_by_id" uuid, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "additional_task_id" uuid NOT NULL, "employee_position_id" uuid NOT NULL, CONSTRAINT "PK_additional_task_participant" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."additional_task" ADD CONSTRAINT "FK_additional_task_created_by" FOREIGN KEY ("created_by_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."additional_task" ADD CONSTRAINT "FK_additional_task_updated_by" FOREIGN KEY ("updated_by_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."additional_task" ADD CONSTRAINT "FK_additional_task_plan_year" FOREIGN KEY ("plan_year_id") REFERENCES "performance"."plan_year"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."additional_task_participant" ADD CONSTRAINT "FK_additional_task_participant_created_by" FOREIGN KEY ("created_by_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."additional_task_participant" ADD CONSTRAINT "FK_additional_task_participant_updated_by" FOREIGN KEY ("updated_by_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."additional_task_participant" ADD CONSTRAINT "FK_additional_task_participant_task" FOREIGN KEY ("additional_task_id") REFERENCES "performance"."additional_task"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."additional_task_participant" ADD CONSTRAINT "FK_additional_task_participant_employee_position" FOREIGN KEY ("employee_position_id") REFERENCES "iam"."employee_positions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."additional_task_participant" DROP CONSTRAINT "FK_additional_task_participant_employee_position"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."additional_task_participant" DROP CONSTRAINT "FK_additional_task_participant_task"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."additional_task_participant" DROP CONSTRAINT "FK_additional_task_participant_updated_by"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."additional_task_participant" DROP CONSTRAINT "FK_additional_task_participant_created_by"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."additional_task" DROP CONSTRAINT "FK_additional_task_plan_year"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."additional_task" DROP CONSTRAINT "FK_additional_task_updated_by"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."additional_task" DROP CONSTRAINT "FK_additional_task_created_by"`,
		);
		await queryRunner.query(
			`DROP TABLE "performance"."additional_task_participant"`,
		);
		await queryRunner.query(`DROP TABLE "performance"."additional_task"`);
	}
}
