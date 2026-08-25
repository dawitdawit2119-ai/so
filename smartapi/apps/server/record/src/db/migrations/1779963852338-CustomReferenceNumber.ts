import { MigrationInterface, QueryRunner } from "typeorm";

export class CustomReferenceNumber1779963852338 implements MigrationInterface {
	name = "CustomReferenceNumber1779963852338";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "is_custom_reference_number" boolean DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "is_custom_reference_number"`,
		);
	}
}
