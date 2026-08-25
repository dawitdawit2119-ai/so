import { MigrationInterface, QueryRunner } from "typeorm";

export class RequestFormSummaryProducerPosition1784809601402
	implements MigrationInterface
{
	name = "RequestFormSummaryProducerPosition1784809601402";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."workflow_definitions" ADD "summary_producer_position_id" uuid`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."workflow_definitions" DROP COLUMN "summary_producer_position_id"`,
		);
	}
}
