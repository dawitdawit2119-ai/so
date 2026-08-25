import { MigrationInterface, QueryRunner } from "typeorm";

export class Subtask1782859584450 implements MigrationInterface {
	name = "Subtask1782859584450";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`
			CREATE TABLE "performance"."subtask" (
				"created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
				"updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(),
				"amharic_created_at" character varying,
				"amharic_updated_at" character varying,
				"created_by_id" uuid,
				"updated_by_id" uuid,
				"id" uuid NOT NULL DEFAULT uuid_generate_v4(),
				"detail_task_id" uuid NOT NULL,
				"name" jsonb NOT NULL,
				"description" jsonb,
				"weight" numeric(10,2),
				CONSTRAINT "PK_subtask" PRIMARY KEY ("id")
			)
		`);

		await queryRunner.query(`
			CREATE INDEX IF NOT EXISTS "IDX_subtask_detail_task_id"
			ON "performance"."subtask" ("detail_task_id")
		`);

		await queryRunner.query(`
			ALTER TABLE "performance"."subtask"
			ADD CONSTRAINT "FK_subtask_detail_task"
			FOREIGN KEY ("detail_task_id")
			REFERENCES "performance"."detail_task"("id")
			ON DELETE CASCADE
			ON UPDATE NO ACTION
		`);

		await queryRunner.query(`
			ALTER TABLE "performance"."subtask"
			ADD CONSTRAINT "FK_subtask_created_by"
			FOREIGN KEY ("created_by_id")
			REFERENCES "iam"."employee_positions"("id")
			ON DELETE NO ACTION
			ON UPDATE NO ACTION
		`);

		await queryRunner.query(`
			ALTER TABLE "performance"."subtask"
			ADD CONSTRAINT "FK_subtask_updated_by"
			FOREIGN KEY ("updated_by_id")
			REFERENCES "iam"."employee_positions"("id")
			ON DELETE NO ACTION
			ON UPDATE NO ACTION
		`);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`
			ALTER TABLE "performance"."subtask"
			DROP CONSTRAINT "FK_subtask_updated_by"
		`);
		await queryRunner.query(`
			ALTER TABLE "performance"."subtask"
			DROP CONSTRAINT "FK_subtask_created_by"
		`);
		await queryRunner.query(`
			ALTER TABLE "performance"."subtask"
			DROP CONSTRAINT "FK_subtask_detail_task"
		`);
		await queryRunner.query(`
			DROP INDEX IF EXISTS "performance"."IDX_subtask_detail_task_id"
		`);
		await queryRunner.query(`
			DROP TABLE "performance"."subtask"
		`);
	}
}
