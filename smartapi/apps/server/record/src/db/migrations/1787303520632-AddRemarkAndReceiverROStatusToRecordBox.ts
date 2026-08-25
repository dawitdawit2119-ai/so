import { MigrationInterface, QueryRunner } from "typeorm";

export class AddRemarkAndReceiverROStatusToRecordBox1787303520632
	implements MigrationInterface
{
	name = "AddRemarkAndReceiverROStatusToRecordBox1787303520632";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_box" ADD "remark" text`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_box" ADD "receiver_ro_status" character varying`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_box" DROP COLUMN "receiver_ro_status"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_box" DROP COLUMN "remark"`,
		);
	}
}
