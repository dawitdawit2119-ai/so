import { MigrationInterface, QueryRunner } from "typeorm";

export class AddMonthToSubtask1782859584460 implements MigrationInterface {
	name = "AddMonthToSubtask1782859584460";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`
			ALTER TABLE "performance"."subtask"
			ADD COLUMN IF NOT EXISTS "month" integer
		`);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`
			ALTER TABLE "performance"."subtask"
			DROP COLUMN IF EXISTS "month"
		`);
	}
}
