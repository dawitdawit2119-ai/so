import { MigrationInterface, QueryRunner } from "typeorm";

export class DelegatedOutgoingHistory1752910734558
	implements MigrationInterface
{
	name = "DelegatedOutgoingHistory1752910734558";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ADD "non_smart_office_receivers" text array`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ADD "non_smart_office_receiver_ccs" text array`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" DROP COLUMN "non_smart_office_receiver_ccs"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" DROP COLUMN "non_smart_office_receivers"`,
		);
	}
}
