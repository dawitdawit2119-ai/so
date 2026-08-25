import { MigrationInterface, QueryRunner } from "typeorm";

export class AccountConfigMigration1760662547038 implements MigrationInterface {
	name = "AccountConfigMigration1760662547038";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "iam"."account_configurations" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "is_mfa_required" boolean NOT NULL DEFAULT false, "user_id" uuid NOT NULL, CONSTRAINT "REL_c9114d71b4447126c0fcc86827" UNIQUE ("user_id"), CONSTRAINT "PK_1917625ed968628a7c1a80df681" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_verifications" ADD "otp_type" character varying NOT NULL DEFAULT 'verify-phone-number'`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."account_configurations" ADD CONSTRAINT "FK_c9114d71b4447126c0fcc86827c" FOREIGN KEY ("user_id") REFERENCES "iam"."users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."account_configurations" DROP CONSTRAINT "FK_c9114d71b4447126c0fcc86827c"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_verifications" DROP COLUMN "otp_type"`,
		);
		await queryRunner.query(`DROP TABLE "iam"."account_configurations"`);
	}
}
