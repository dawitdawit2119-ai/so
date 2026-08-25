import { MigrationInterface, QueryRunner } from "typeorm";

export class AchievementAdditionalTask1782000000001
	implements MigrationInterface
{
	name = "AchievementAdditionalTask1782000000001";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."achievement" ALTER COLUMN "detail_task_id" DROP NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."achievement" ALTER COLUMN "expectation_id" DROP NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."achievement" ADD "additional_task_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."achievement" ADD CONSTRAINT "FK_achievement_additional_task" FOREIGN KEY ("additional_task_id") REFERENCES "performance"."additional_task"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."achievement" DROP CONSTRAINT "FK_achievement_additional_task"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."achievement" DROP COLUMN "additional_task_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."achievement" ALTER COLUMN "expectation_id" SET NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."achievement" ALTER COLUMN "detail_task_id" SET NOT NULL`,
		);
	}
}
