import { MigrationInterface, QueryRunner } from "typeorm";

export class NonSmartOfficeRecordStatus1760603183822
	implements MigrationInterface
{
	name = "NonSmartOfficeRecordStatus1760603183822";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "non_smart_office_record_status" character varying NOT NULL DEFAULT 'not_assigned'`,
		);
		await queryRunner.query(`
            UPDATE "record"."records"
            SET "non_smart_office_record_status" = 'assigned'
            WHERE "id" IN (
                SELECT r.id
                FROM "record"."records" AS r
                INNER JOIN "record"."record_box" AS rb ON rb.record_id = r.id
                WHERE r.record_type = 'non_smart_user'
            )
        `);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "non_smart_office_record_status"`,
		);
	}
}
