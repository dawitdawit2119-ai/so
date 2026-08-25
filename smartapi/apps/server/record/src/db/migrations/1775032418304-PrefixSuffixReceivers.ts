import { MigrationInterface, QueryRunner } from "typeorm";

export class PrefixSuffixReceivers1775032418304 implements MigrationInterface {
	name = "PrefixSuffixReceivers1775032418304";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "record"."record_non_smart_receivers" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "record_content_id" uuid NOT NULL, "name" text, "order" integer, "suffix" text, "prefix" text, CONSTRAINT "PK_a5b1576fc55e6e365d03d3ca1c8" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_units" ADD "order" integer`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_units" ADD "suffix" text`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_units" ADD "prefix" text`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_ccs" ADD "order" integer`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_ccs" ADD "suffix" text`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_ccs" ADD "prefix" text`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_non_smart_receivers" ADD CONSTRAINT "FK_ba9a1788b43772e1933e66e1a1a" FOREIGN KEY ("record_content_id") REFERENCES "record"."record_contents"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_non_smart_receivers" ADD "is_cc" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_non_smart_receivers" DROP CONSTRAINT "FK_ba9a1788b43772e1933e66e1a1a"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_ccs" DROP COLUMN "prefix"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_ccs" DROP COLUMN "suffix"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_ccs" DROP COLUMN "order"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_units" DROP COLUMN "prefix"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_units" DROP COLUMN "suffix"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_units" DROP COLUMN "order"`,
		);
		await queryRunner.query(`DROP TABLE "record"."record_non_smart_receivers"`);
	}
}
