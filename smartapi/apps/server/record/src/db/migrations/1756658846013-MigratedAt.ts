import { MigrationInterface, QueryRunner } from "typeorm";

export class MigratedAt1756658846013 implements MigrationInterface {
	name = "MigratedAt1756658846013";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "migrated_at" TIMESTAMP WITH TIME ZONE`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "migrated_at"`,
		);
	}
}
