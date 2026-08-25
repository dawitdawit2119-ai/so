import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordDelegation1774341251355 implements MigrationInterface {
	name = "RecordDelegation1774341251355";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_templates" ADD "header_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_templates" ADD "footer_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_templates" ADD CONSTRAINT "FK_1c13cd94943fb95d5ad692a4b92" FOREIGN KEY ("header_id") REFERENCES "iam"."headers"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_templates" ADD CONSTRAINT "FK_13f169ca559cc0f4d337d22c5f8" FOREIGN KEY ("footer_id") REFERENCES "iam"."footers"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_templates" DROP CONSTRAINT "FK_13f169ca559cc0f4d337d22c5f8"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_templates" DROP CONSTRAINT "FK_1c13cd94943fb95d5ad692a4b92"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_templates" DROP COLUMN "footer_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_templates" DROP COLUMN "header_id"`,
		);
	}
}
