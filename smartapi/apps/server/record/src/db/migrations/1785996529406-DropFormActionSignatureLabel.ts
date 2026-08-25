import { MigrationInterface, QueryRunner } from "typeorm";

export class DropFormActionSignatureLabel1785996529406
	implements MigrationInterface
{
	name = "DropFormActionSignatureLabel1785996529406";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."form_action_signatures" DROP COLUMN IF EXISTS "label"`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."form_action_signatures" ADD "label" jsonb NOT NULL DEFAULT '{"en":"Signed By","am":"የፈረመው"}'`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."form_action_signatures" ALTER COLUMN "label" DROP DEFAULT`,
		);
	}
}
