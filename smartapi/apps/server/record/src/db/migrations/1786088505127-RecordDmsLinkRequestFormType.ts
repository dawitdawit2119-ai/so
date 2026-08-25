import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordDmsLinkRequestFormType1786088505127
	implements MigrationInterface
{
	name = "RecordDmsLinkRequestFormType1786088505127";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_dms_links" ADD COLUMN IF NOT EXISTS "request_form_type" character varying`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_dms_links" DROP COLUMN IF EXISTS "request_form_type"`,
		);
	}
}
