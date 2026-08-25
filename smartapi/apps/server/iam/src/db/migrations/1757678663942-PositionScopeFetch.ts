import { MigrationInterface, QueryRunner } from "typeorm";

export class PositionScopeFetch1757678663942 implements MigrationInterface {
	name = "PositionScopeFetch1757678663942";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "position_scope_to_fetch" character varying NOT NULL DEFAULT 'all'`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_configurations" ADD "position_scope_to_fetch" character varying`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."position_configurations" DROP COLUMN "position_scope_to_fetch"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "position_scope_to_fetch"`,
		);
	}
}
