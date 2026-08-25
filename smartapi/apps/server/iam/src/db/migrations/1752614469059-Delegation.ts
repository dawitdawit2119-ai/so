import { MigrationInterface, QueryRunner } from "typeorm";

export class Delegation1752614469059 implements MigrationInterface {
	name = "Delegation1752614469059";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" ADD "delegator_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" ADD CONSTRAINT "FK_69c667bcb16ad2c114cb58f1232" FOREIGN KEY ("delegator_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" DROP CONSTRAINT "FK_69c667bcb16ad2c114cb58f1232"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" DROP COLUMN "delegator_id"`,
		);
	}
}
