import { MigrationInterface, QueryRunner } from "typeorm";

export class UnitMaxFileUploadSize1785139293242 implements MigrationInterface {
	name = "UnitMaxFileUploadSize1785139293242";

	async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."unit_size_limits" ADD "max_file_upload_bytes" bigint`,
		);
	}

	async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."unit_size_limits" DROP COLUMN "max_file_upload_bytes"`,
		);
	}
}
