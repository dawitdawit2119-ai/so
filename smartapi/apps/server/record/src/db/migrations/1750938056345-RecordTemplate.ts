import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordTemplate1750938056345 implements MigrationInterface {
	name = "RecordTemplate1750938056345";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "record"."record_templates" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" jsonb NOT NULL, "key" character varying NOT NULL, "subject" character varying, "body" character varying, "sincerely_text" character varying, "unit_id" uuid, CONSTRAINT "PK_e3824e5bc742fe49f0c25d18837" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "record_template_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_templates" ADD CONSTRAINT "FK_3e1906d9fd618e70702e7a4e372" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD CONSTRAINT "FK_3aac344a8e2b3ed8c2d076b8e59" FOREIGN KEY ("record_template_id") REFERENCES "record"."record_templates"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP CONSTRAINT "FK_3aac344a8e2b3ed8c2d076b8e59"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_templates" DROP CONSTRAINT "FK_3e1906d9fd618e70702e7a4e372"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "record_template_id"`,
		);
		await queryRunner.query(`DROP TABLE "record"."record_templates"`);
	}
}
