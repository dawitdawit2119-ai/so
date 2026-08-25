import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordViewer1761267336832 implements MigrationInterface {
	name = "RecordViewer1761267336832";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_viewers" DROP CONSTRAINT "FK_4d16042e65408b962f1e6549a10"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_viewers" DROP COLUMN "recordId"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_viewers" DROP COLUMN "record_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_viewers" ADD "record_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_viewers" ADD CONSTRAINT "FK_5486372102be70b69a2c29e2c0e" FOREIGN KEY ("record_id") REFERENCES "record"."records"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_viewers" DROP CONSTRAINT "FK_5486372102be70b69a2c29e2c0e"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_viewers" DROP COLUMN "record_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_viewers" ADD "record_id" character varying`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_viewers" ADD "recordId" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_viewers" ADD CONSTRAINT "FK_4d16042e65408b962f1e6549a10" FOREIGN KEY ("recordId") REFERENCES "record"."records"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}
}
