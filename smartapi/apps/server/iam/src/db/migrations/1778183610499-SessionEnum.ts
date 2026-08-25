import { MigrationInterface, QueryRunner } from "typeorm";

export class SessionEnum1778183610499 implements MigrationInterface {
	name = "SessionEnum1778183610499";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."sessions" ADD "status_temp" character varying`,
		);
		await queryRunner.query(
			`UPDATE "iam"."sessions" SET "status_temp" = "status"::text`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."sessions" DROP COLUMN "status"`,
		);
		await queryRunner.query(`DROP TYPE "iam"."sessions_status_enum"`);
		await queryRunner.query(
			`ALTER TABLE "iam"."sessions" ADD "status" character varying NOT NULL DEFAULT 'ACTIVE'`,
		);
		await queryRunner.query(
			`UPDATE "iam"."sessions" SET "status" = "status_temp" WHERE "status_temp" IS NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."sessions" DROP COLUMN "status_temp"`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."sessions" ADD "status_temp" character varying`,
		);
		await queryRunner.query(
			`UPDATE "iam"."sessions" SET "status_temp" = "status"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."sessions" DROP COLUMN "status"`,
		);
		await queryRunner.query(
			`CREATE TYPE "iam"."sessions_status_enum" AS ENUM('ACTIVE', 'TERMINATED', 'EXPIRED', 'LOGGED_OUT')`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."sessions" ADD "status" "iam"."sessions_status_enum" NOT NULL DEFAULT 'ACTIVE'`,
		);
		await queryRunner.query(
			`UPDATE "iam"."sessions" SET "status" = "status_temp"::iam.sessions_status_enum WHERE "status_temp" IS NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."sessions" DROP COLUMN "status_temp"`,
		);
	}
}
