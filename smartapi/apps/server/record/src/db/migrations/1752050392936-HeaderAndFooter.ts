import { MigrationInterface, QueryRunner } from "typeorm";

export class HeaderAndFooter1752050392936 implements MigrationInterface {
	name = "HeaderAndFooter1752050392936";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ADD "header_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ADD "footer_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ADD CONSTRAINT "FK_967fd1768b763b9bc7ca53e5788" FOREIGN KEY ("header_id") REFERENCES "iam"."headers"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ADD CONSTRAINT "FK_999e9e929693b3f83b59b4cf050" FOREIGN KEY ("footer_id") REFERENCES "iam"."footers"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" DROP CONSTRAINT "FK_999e9e929693b3f83b59b4cf050"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" DROP CONSTRAINT "FK_967fd1768b763b9bc7ca53e5788"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" DROP COLUMN "footer_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" DROP COLUMN "header_id"`,
		);
	}
}
