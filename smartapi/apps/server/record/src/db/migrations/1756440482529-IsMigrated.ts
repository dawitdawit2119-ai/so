import { MigrationInterface, QueryRunner } from "typeorm";

export class IsMigrated1756440482529 implements MigrationInterface {
	name = "IsMigrated1756440482529";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "is_migrated" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "is_migrated"`,
		);
	}
}
