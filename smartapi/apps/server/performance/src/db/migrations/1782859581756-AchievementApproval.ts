import { MigrationInterface, QueryRunner } from "typeorm";

export class AchievementApproval1782859581756 implements MigrationInterface {
	name = "AchievementApproval1782859581756";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."achievement" ADD COLUMN IF NOT EXISTS "status" character varying NOT NULL DEFAULT 'approved'`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."achievement" ADD COLUMN IF NOT EXISTS "reviewed_by_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."achievement" ADD COLUMN IF NOT EXISTS "reviewed_at" TIMESTAMP WITH TIME ZONE`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."achievement" ADD COLUMN IF NOT EXISTS "rejection_remark" text`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."achievement" ALTER COLUMN "status" SET DEFAULT 'pending'`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."achievement" ADD CONSTRAINT "FK_achievement_reviewed_by" FOREIGN KEY ("reviewed_by_id") REFERENCES "iam"."employee_positions"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."achievement" DROP CONSTRAINT IF EXISTS "FK_achievement_reviewed_by"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."achievement" DROP COLUMN IF EXISTS "rejection_remark"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."achievement" DROP COLUMN IF EXISTS "reviewed_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."achievement" DROP COLUMN IF EXISTS "reviewed_by_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "performance"."achievement" DROP COLUMN IF EXISTS "status"`,
		);
	}
}
