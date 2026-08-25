import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordTemplate1750938656713 implements MigrationInterface {
	name = "RecordTemplate1750938656713";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP CONSTRAINT "FK_3aac344a8e2b3ed8c2d076b8e59"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "record_template_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ADD "record_template_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ADD CONSTRAINT "FK_8a01a32d3e945f28c571f8879b3" FOREIGN KEY ("record_template_id") REFERENCES "record"."record_templates"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" DROP CONSTRAINT "FK_8a01a32d3e945f28c571f8879b3"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" DROP COLUMN "record_template_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "record_template_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD CONSTRAINT "FK_3aac344a8e2b3ed8c2d076b8e59" FOREIGN KEY ("record_template_id") REFERENCES "record"."record_templates"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}
}
