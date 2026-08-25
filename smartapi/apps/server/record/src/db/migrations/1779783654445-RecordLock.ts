import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordLock1779783654445 implements MigrationInterface {
	name = "RecordLock1779783654445";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "is_locked" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "is_locked"`,
		);
	}
}
