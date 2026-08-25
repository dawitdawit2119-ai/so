import { MigrationInterface, QueryRunner } from "typeorm";

export class UnitConfig1778057648519 implements MigrationInterface {
	name = "UnitConfig1778057648519";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_templates" DROP CONSTRAINT "UQ_c0f61ace893d5ba7ee7e272d304"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_templates" ADD "locale" character varying NOT NULL DEFAULT 'am'`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_templates" ADD CONSTRAINT "UQ_74f8651a6d66f992c55e5966412" UNIQUE ("key", "unit_id", "locale")`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_templates" DROP CONSTRAINT "UQ_74f8651a6d66f992c55e5966412"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_templates" DROP COLUMN "locale"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_templates" ADD CONSTRAINT "UQ_c0f61ace893d5ba7ee7e272d304" UNIQUE ("key", "unit_id")`,
		);
	}
}
