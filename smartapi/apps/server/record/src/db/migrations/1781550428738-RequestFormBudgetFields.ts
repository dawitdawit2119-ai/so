import { MigrationInterface, QueryRunner } from "typeorm";

export class RequestFormBudgetFields1781550428738
	implements MigrationInterface
{
	name = "RequestFormBudgetFields1781550428738";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_dms_links" ADD "form_fields" jsonb`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_dms_links" DROP COLUMN "form_fields"`,
		);
	}
}
