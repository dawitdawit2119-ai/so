import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordDelegation1774342710949 implements MigrationInterface {
	name = "RecordDelegation1774342710949";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`UPDATE "record"."record_templates" SET key = key || '-' || lpad(floor(random() * 1000)::int::text, 3, '0')`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_templates" ADD CONSTRAINT "UQ_c0f61ace893d5ba7ee7e272d304" UNIQUE ("key", "unit_id")`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_templates" DROP CONSTRAINT "UQ_c0f61ace893d5ba7ee7e272d304"`,
		);
	}
}
