import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordInitiatorEmployeePosition1752565208642
	implements MigrationInterface
{
	name = "RecordInitiatorEmployeePosition1752565208642";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP CONSTRAINT "FK_368a8438202f8221cccc7f0f300"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD CONSTRAINT "FK_368a8438202f8221cccc7f0f300" FOREIGN KEY ("initiator_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE CASCADE`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP CONSTRAINT "FK_368a8438202f8221cccc7f0f300"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD CONSTRAINT "FK_368a8438202f8221cccc7f0f300" FOREIGN KEY ("initiator_id") REFERENCES "iam"."employees"("id") ON DELETE NO ACTION ON UPDATE CASCADE`,
		);
	}
}
