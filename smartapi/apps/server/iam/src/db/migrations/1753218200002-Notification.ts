import { MigrationInterface, QueryRunner } from "typeorm";

export class Notification1753218200002 implements MigrationInterface {
	name = "Notification1753218200002";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."notifications" ADD "position_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."notifications" ADD "employee_position_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."notifications" ADD CONSTRAINT "FK_59b3769baf8f4d693bbd665edd2" FOREIGN KEY ("position_id") REFERENCES "iam"."positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."notifications" ADD CONSTRAINT "FK_e1491773523ec3be33ee39c69a0" FOREIGN KEY ("employee_position_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."notifications" DROP CONSTRAINT "FK_e1491773523ec3be33ee39c69a0"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."notifications" DROP CONSTRAINT "FK_59b3769baf8f4d693bbd665edd2"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."notifications" DROP COLUMN "employee_position_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."notifications" DROP COLUMN "position_id"`,
		);
	}
}
