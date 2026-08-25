import { MigrationInterface, QueryRunner } from "typeorm";

export class NonSmartCC1753300605479 implements MigrationInterface {
	name = "NonSmartCC1753300605479";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_ccs" ADD "employee_position_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ADD "non_smart_office_receiver_employee_ccs" text array`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_ccs" ADD CONSTRAINT "FK_df9aeb123ca0923f1629f19ca7c" FOREIGN KEY ("employee_position_id") REFERENCES "iam"."employee_positions"("id") ON DELETE SET NULL ON UPDATE CASCADE`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_ccs" DROP CONSTRAINT "FK_df9aeb123ca0923f1629f19ca7c"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" DROP COLUMN "non_smart_office_receiver_employee_ccs"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_ccs" DROP COLUMN "employee_position_id"`,
		);
	}
}
