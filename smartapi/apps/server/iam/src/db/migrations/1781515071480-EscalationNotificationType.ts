import { MigrationInterface, QueryRunner } from "typeorm";

export class EscalationNotificationType1781515071480
	implements MigrationInterface
{
	name = "EscalationNotificationType1781515071480";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "escalation_notification_type" character varying NOT NULL DEFAULT 'jump'`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "escalation_notification_channel" character varying NOT NULL DEFAULT 'INBOX'`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "escalation_notification_channel"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "escalation_notification_type"`,
		);
	}
}
