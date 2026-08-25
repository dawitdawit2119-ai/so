import { MigrationInterface, QueryRunner } from "typeorm";

export class PositionConfiguration1754507526687 implements MigrationInterface {
	name = "PositionConfiguration1754507526687";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "iam"."position_configurations" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "sms_notification_when_record_submitted" boolean NOT NULL DEFAULT false, "email_notification_when_record_submitted" boolean NOT NULL DEFAULT false, "inbox_notification_when_record_submitted" boolean NOT NULL DEFAULT false, "skip_workflow_if_not_assigned" jsonb, "position_id" uuid NOT NULL, CONSTRAINT "REL_2843307d02d670d0dcf14d2b28" UNIQUE ("position_id"), CONSTRAINT "PK_c5f1dafeae87ba8ed5341c8771a" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_configurations" ADD CONSTRAINT "FK_2843307d02d670d0dcf14d2b28c" FOREIGN KEY ("position_id") REFERENCES "iam"."positions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."position_configurations" DROP CONSTRAINT "FK_2843307d02d670d0dcf14d2b28c"`,
		);
		await queryRunner.query(`DROP TABLE "iam"."position_configurations"`);
	}
}
