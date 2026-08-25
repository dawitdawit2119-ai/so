import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordTag1758866669382 implements MigrationInterface {
	name = "RecordTag1758866669382";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "record"."record_tags" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" jsonb NOT NULL, "key" character varying NOT NULL, "unitId" uuid NOT NULL, CONSTRAINT "PK_1711b23eda6f74d1c500528b2f2" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "record"."record_record_tags" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "record_content_id" uuid NOT NULL, "record_tag_id" uuid NOT NULL, CONSTRAINT "PK_3f0678f0b27bc5b1eef259fd8cf" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_tags" ADD CONSTRAINT "FK_3ae0f8510d5ef61075c3f9d444b" FOREIGN KEY ("unitId") REFERENCES "iam"."units"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_record_tags" ADD CONSTRAINT "FK_f87f5f47b2180eaf01f2ec9eb6d" FOREIGN KEY ("record_content_id") REFERENCES "record"."record_contents"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_record_tags" ADD CONSTRAINT "FK_f79aa99b742015d6a58a756fc8b" FOREIGN KEY ("record_tag_id") REFERENCES "record"."record_tags"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_record_tags" DROP CONSTRAINT "FK_f79aa99b742015d6a58a756fc8b"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_record_tags" DROP CONSTRAINT "FK_f87f5f47b2180eaf01f2ec9eb6d"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_tags" DROP CONSTRAINT "FK_3ae0f8510d5ef61075c3f9d444b"`,
		);
		await queryRunner.query(`DROP TABLE "record"."record_record_tags"`);
		await queryRunner.query(`DROP TABLE "record"."record_tags"`);
	}
}
