import { MigrationInterface, QueryRunner } from "typeorm";

export class FailedMigrations1756925798564 implements MigrationInterface {
	name = "FailedMigrations1756925798564";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."failed_migrations" ADD "status" character varying NOT NULL DEFAULT 'FAILED'`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."failed_migrations" DROP COLUMN "status"`,
		);
	}
}
