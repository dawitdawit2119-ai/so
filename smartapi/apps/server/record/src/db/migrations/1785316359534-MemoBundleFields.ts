import { MigrationInterface, QueryRunner } from "typeorm";

export class MemoBundleFields1785316359534 implements MigrationInterface {
	name = "MemoBundleFields1785316359534";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "request_form_budget_filler_position_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "request_form_memo_preparer_position_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "request_form_contributor_position_ids" jsonb`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "request_form_contributor_position_ids"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "request_form_memo_preparer_position_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "request_form_budget_filler_position_id"`,
		);
	}
}
