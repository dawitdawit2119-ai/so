import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordCCEmployee1757667100749 implements MigrationInterface {
	name = "RecordCCEmployee1757667100749";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_ccs" ADD "seen_by_employee_position_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_ccs" ADD CONSTRAINT "FK_213d8ab89be557fa5052509ebf1" FOREIGN KEY ("seen_by_employee_position_id") REFERENCES "iam"."employee_positions"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_ccs" DROP CONSTRAINT "FK_213d8ab89be557fa5052509ebf1"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_ccs" DROP COLUMN "seen_by_employee_position_id"`,
		);
	}
}
