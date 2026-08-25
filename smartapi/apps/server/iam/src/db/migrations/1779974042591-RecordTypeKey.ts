import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordTypeKey1779974042591 implements MigrationInterface {
	name = "RecordTypeKey1779974042591";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."headers" ADD "record_type_key" character varying`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."headers" DROP COLUMN "record_type_key"`,
		);
	}
}
