import { MigrationInterface, QueryRunner } from "typeorm";

export class InReplyTo1754890976154 implements MigrationInterface {
	name = "InReplyTo1754890976154";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "in_reply_to_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD CONSTRAINT "FK_8ea603ff77d3b7f636dc2ff6c25" FOREIGN KEY ("in_reply_to_id") REFERENCES "record"."records"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP CONSTRAINT "FK_8ea603ff77d3b7f636dc2ff6c25"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "in_reply_to_id"`,
		);
	}
}
