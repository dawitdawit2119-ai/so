import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordTypeKey1779974942066 implements MigrationInterface {
	name = "RecordTypeKey1779974942066";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."footers" ADD "record_type_key" character varying`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."footers" DROP COLUMN "record_type_key"`,
		);
	}
}
