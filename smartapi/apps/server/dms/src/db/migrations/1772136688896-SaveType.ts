import { MigrationInterface, QueryRunner } from "typeorm";

export class SaveType1772136688896 implements MigrationInterface {
	name = "SaveType1772136688896";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."document_versions" ADD "only_office_save_status" integer NOT NULL DEFAULT '6'`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."document_versions" DROP COLUMN "only_office_save_status"`,
		);
	}
}
