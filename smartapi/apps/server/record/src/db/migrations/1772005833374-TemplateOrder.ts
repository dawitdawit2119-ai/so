import { MigrationInterface, QueryRunner } from "typeorm";

export class TemplateOrder1772005833374 implements MigrationInterface {
	name = "TemplateOrder1772005833374";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."template_setting" ADD "rank" character varying`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."template_setting" DROP COLUMN "rank"`,
		);
	}
}
