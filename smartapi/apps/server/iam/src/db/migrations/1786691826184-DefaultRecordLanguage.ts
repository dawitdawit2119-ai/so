import { MigrationInterface, QueryRunner } from "typeorm";

export class DefaultRecordLanguage1786691826184 implements MigrationInterface {
	name = "DefaultRecordLanguage1786691826184";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "default_record_language" character varying`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "default_record_language"`,
		);
	}
}
