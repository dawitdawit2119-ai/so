import { MigrationInterface, QueryRunner } from "typeorm";

export class LockDocumentsForRequestForm1784886250655
	implements MigrationInterface
{
	name = "LockDocumentsForRequestForm1784886250655";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."documents" ADD "is_locked_for_request_form" boolean NOT NULL DEFAULT false`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."documents" ADD "request_form_locked_at" TIMESTAMP WITH TIME ZONE`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."documents" DROP COLUMN "request_form_locked_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."documents" DROP COLUMN "is_locked_for_request_form"`,
		);
	}
}
