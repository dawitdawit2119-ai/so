import { MigrationInterface, QueryRunner } from "typeorm";

export class RequestFormAttachmentShell1784809198499
	implements MigrationInterface
{
	name = "RequestFormAttachmentShell1784809198499";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "is_request_form_attachment_shell" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "is_request_form_attachment_shell"`,
		);
	}
}
