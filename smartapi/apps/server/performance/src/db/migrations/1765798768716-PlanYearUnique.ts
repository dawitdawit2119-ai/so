import { MigrationInterface, QueryRunner } from "typeorm";

export class PlanYearUnique1765798768716 implements MigrationInterface {
	name = "PlanYearUnique1765798768716";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."plan_year" ADD CONSTRAINT "UQ_9e6a9e894367db16ecdc8ac7574" UNIQUE ("year")`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."plan_year" DROP CONSTRAINT "UQ_9e6a9e894367db16ecdc8ac7574"`,
		);
	}
}
