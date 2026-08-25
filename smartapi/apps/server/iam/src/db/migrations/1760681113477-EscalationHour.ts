import { MigrationInterface, QueryRunner } from "typeorm";

export class EscalationHour1760681113477 implements MigrationInterface {
	name = "EscalationHour1760681113477";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "urgent_letter_escalation_hour" integer`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "on_review_letter_escalation_hour" integer`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "urgent_on_review_letter_escalation_hour" integer`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "urgent_on_review_letter_escalation_hour"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "on_review_letter_escalation_hour"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "urgent_letter_escalation_hour"`,
		);
	}
}
