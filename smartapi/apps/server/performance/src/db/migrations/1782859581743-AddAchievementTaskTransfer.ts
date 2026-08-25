import { MigrationInterface, QueryRunner } from "typeorm";

export class AddAchievementTaskTransfer1782859581743
	implements MigrationInterface
{
	name = "AddAchievementTaskTransfer1782859581743";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."achievement" ADD COLUMN IF NOT EXISTS "task_transfer" boolean NOT NULL DEFAULT false`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."achievement" ADD COLUMN IF NOT EXISTS "transfer_amount" numeric(10,2) NOT NULL DEFAULT 0`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."achievement" DROP COLUMN IF EXISTS "transfer_amount"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."achievement" DROP COLUMN IF EXISTS "task_transfer"`,
		);
	}
}
