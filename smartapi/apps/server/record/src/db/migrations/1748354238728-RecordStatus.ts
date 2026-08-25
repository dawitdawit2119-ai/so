import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordStatus1748354238728 implements MigrationInterface {
	name = "RecordStatus1748354238728";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "initiationType" character varying NOT NULL DEFAULT 'self'`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "initiationType"`,
		);
	}
}
