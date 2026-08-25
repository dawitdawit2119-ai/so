import { MigrationInterface, QueryRunner } from "typeorm";

export class ExpectationOverachievementRemark1781857859192
	implements MigrationInterface
{
	name = "ExpectationOverachievementRemark1781857859192";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."expectation" ADD "overachievement_remark" text`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "performance"."expectation" DROP COLUMN "overachievement_remark"`,
		);
	}
}
