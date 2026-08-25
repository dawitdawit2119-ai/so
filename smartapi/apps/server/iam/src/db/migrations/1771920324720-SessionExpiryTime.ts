import { MigrationInterface, QueryRunner } from "typeorm";

export class SessionExpiryTime1771920324720 implements MigrationInterface {
	name = "SessionExpiryTime1771920324720";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."sessions" ADD "expiry_time" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."sessions" ADD "refresh_count" integer NOT NULL DEFAULT '0'`,
		);
		await queryRunner.query(
			`CREATE TYPE "iam"."sessions_status_enum" AS ENUM('ACTIVE', 'TERMINATED', 'EXPIRED', 'LOGGED_OUT')`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."sessions" ADD "status" "iam"."sessions_status_enum" NOT NULL DEFAULT 'ACTIVE'`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."sessions" DROP COLUMN "status"`,
		);
		await queryRunner.query(`DROP TYPE "iam"."sessions_status_enum"`);
		await queryRunner.query(
			`ALTER TABLE "iam"."sessions" DROP COLUMN "refresh_count"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."sessions" DROP COLUMN "expiry_time"`,
		);
	}
}
