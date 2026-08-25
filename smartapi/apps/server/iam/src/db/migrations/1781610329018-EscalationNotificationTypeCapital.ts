import { MigrationInterface, QueryRunner } from "typeorm";

export class EscalationNotificationTypeCapital1781610329018
	implements MigrationInterface
{
	name = "EscalationNotificationTypeCapital1781610329018";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ALTER COLUMN "escalation_notification_type" SET DEFAULT 'JUMP'`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ALTER COLUMN "escalation_notification_type" SET DEFAULT 'jump'`,
		);
	}
}
