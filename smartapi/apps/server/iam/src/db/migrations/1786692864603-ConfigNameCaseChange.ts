import { MigrationInterface, QueryRunner } from "typeorm";

export class ConfigNameCaseChange1786692864603 implements MigrationInterface {
	name = "ConfigNameCaseChange1786692864603";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."system_configurations" RENAME COLUMN "minimumPasswordLength" TO "minimum_password_length"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."system_configurations" RENAME COLUMN "maximumPasswordLength" TO "maximum_password_length"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."system_configurations" RENAME COLUMN "passwordExpiry" TO "password_expiry"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."system_configurations" RENAME COLUMN "sessionTimeout" TO "session_timeout"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."system_configurations" RENAME COLUMN "isDefaultPasswordEnabled" TO "is_default_password_enabled"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."system_configurations" RENAME COLUMN "defaultPassword" TO "default_password"`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."system_configurations" RENAME COLUMN "smtp_from_name" TO "smtpFromName"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."system_configurations" RENAME COLUMN "smtp_from_address" TO "smtpFromAddress"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."system_configurations" RENAME COLUMN "smtp_secure" TO "smtpSecure"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."system_configurations" RENAME COLUMN "smtp_password" TO "smtpPassword"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."system_configurations" RENAME COLUMN "smtp_username" TO "smtpUsername"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."system_configurations" RENAME COLUMN "smtp_port" TO "smtpPort"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."system_configurations" RENAME COLUMN "smtp_host" TO "smtpHost"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."system_configurations" RENAME COLUMN "is_email_sending_enabled" TO "isEmailSendingEnabled"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."system_configurations" RENAME COLUMN "default_password" TO "defaultPassword"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."system_configurations" RENAME COLUMN "is_default_password_enabled" TO "isDefaultPasswordEnabled"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."system_configurations" RENAME COLUMN "session_timeout" TO "sessionTimeout"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."system_configurations" RENAME COLUMN "password_expiry" TO "passwordExpiry"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."system_configurations" RENAME COLUMN "maximum_password_length" TO "maximumPasswordLength"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."system_configurations" RENAME COLUMN "minimum_password_length" TO "minimumPasswordLength"`,
		);
	}
}
