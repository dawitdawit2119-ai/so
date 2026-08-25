import { MigrationInterface, QueryRunner } from "typeorm";

export class AddStatusToRecordCC1779280000000 implements MigrationInterface {
	name = "AddStatusToRecordCC1779280000000";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_ccs" ADD "status" character varying NOT NULL DEFAULT 'draft'`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_ccs" DROP COLUMN "status"`,
		);
	}
}
