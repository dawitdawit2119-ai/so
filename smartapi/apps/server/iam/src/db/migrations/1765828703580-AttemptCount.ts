import { MigrationInterface, QueryRunner } from "typeorm";

export class AttemptCount1765828703580 implements MigrationInterface {
	name = "AttemptCount1765828703580";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."user_verifications" ADD "attempt_count" integer NOT NULL DEFAULT '0'`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."user_verifications" DROP COLUMN "attempt_count"`,
		);
	}
}
