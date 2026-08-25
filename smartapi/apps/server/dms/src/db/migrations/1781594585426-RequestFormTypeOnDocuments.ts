import { MigrationInterface, QueryRunner } from "typeorm";

export class RequestFormTypeOnDocuments1781594585426
	implements MigrationInterface
{
	name = "RequestFormTypeOnDocuments1781594585426";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."documents" ADD "request_form_type" character varying`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_templates" ADD "request_form_type" character varying`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."document_templates" DROP COLUMN "request_form_type"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."documents" DROP COLUMN "request_form_type"`,
		);
	}
}
