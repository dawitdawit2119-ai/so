import { MigrationInterface, QueryRunner } from "typeorm";

export class FaydaAuthorizationTransaction1786521142537
	implements MigrationInterface
{
	name = "FaydaAuthorizationTransaction1786521142537";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "iam"."fayda_authorization_transactions" ("state_hash" character varying(64) NOT NULL, "code_verifier" character varying(128) NOT NULL, "expires_at" TIMESTAMP WITH TIME ZONE NOT NULL, CONSTRAINT "PK_fayda_authorization_transactions_state_hash" PRIMARY KEY ("state_hash"))`,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_fayda_authorization_transactions_expires_at" ON "iam"."fayda_authorization_transactions" ("expires_at")`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`DROP INDEX "iam"."IDX_fayda_authorization_transactions_expires_at"`,
		);
		await queryRunner.query(
			`DROP TABLE "iam"."fayda_authorization_transactions"`,
		);
	}
}
