import { MigrationInterface, QueryRunner } from "typeorm";

export class RecCollabAmharicCreatedAt1761986908246
	implements MigrationInterface
{
	name = "RecCollabAmharicCreatedAt1761986908246";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_viewers" DROP CONSTRAINT "FK_5486372102be70b69a2c29e2c0e"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_viewers" ADD CONSTRAINT "FK_5486372102be70b69a2c29e2c0e" FOREIGN KEY ("record_id") REFERENCES "record"."records"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_viewers" DROP CONSTRAINT "FK_5486372102be70b69a2c29e2c0e"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_viewers" ADD CONSTRAINT "FK_5486372102be70b69a2c29e2c0e" FOREIGN KEY ("record_id") REFERENCES "record"."records"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}
}
