import { MigrationInterface, QueryRunner } from "typeorm";

export class EscalationHour1759437694476 implements MigrationInterface {
	name = "EscalationHour1759437694476";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "escalation_hour" integer`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "escalation_hour"`,
		);
	}
}
