import { MigrationInterface, QueryRunner } from "typeorm";

export class Template1769154244422 implements MigrationInterface {
	name = "Template1769154244422";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_sequences" DROP CONSTRAINT "UQ_06b3d944e097f596b99bce27026"`,
		);
		await queryRunner.query(
			`CREATE TABLE "record"."resource_type" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "amharic_created_at" character varying, "amharic_updated_at" character varying, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "code" character varying NOT NULL, "name" jsonb NOT NULL, "description" jsonb, CONSTRAINT "UQ_7625579f3bcaf21384d6190fdf2" UNIQUE ("code"), CONSTRAINT "PK_a7ce3257b16bbb1372e2f6424f4" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "record"."resource" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "amharic_created_at" character varying, "amharic_updated_at" character varying, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "resource_type_id" uuid NOT NULL, "unit_id" uuid, "name" jsonb NOT NULL, "description" jsonb, "isActive" boolean NOT NULL DEFAULT true, "file_path" text NOT NULL, CONSTRAINT "PK_e2894a5867e06ae2e8889f1173f" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_sequences" ADD CONSTRAINT "UQ_d5b5c9d16b9c85ebdfb562c42c0" UNIQUE ("year", "unit_id", "record_sequence_type", "record_prefix_id", "count")`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."resource" ADD CONSTRAINT "FK_d8d95de2b694aeba55554428f38" FOREIGN KEY ("resource_type_id") REFERENCES "record"."resource_type"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."resource" ADD CONSTRAINT "FK_ec54ddb7eb356b01aaddcab7ea6" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."resource" DROP CONSTRAINT "FK_ec54ddb7eb356b01aaddcab7ea6"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."resource" DROP CONSTRAINT "FK_d8d95de2b694aeba55554428f38"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_sequences" DROP CONSTRAINT "UQ_d5b5c9d16b9c85ebdfb562c42c0"`,
		);
		await queryRunner.query(`DROP TABLE "record"."resource"`);
		await queryRunner.query(`DROP TABLE "record"."resource_type"`);
		await queryRunner.query(
			`ALTER TABLE "record"."record_sequences" ADD CONSTRAINT "UQ_06b3d944e097f596b99bce27026" UNIQUE ("year", "unit_id", "record_sequence_type")`,
		);
	}
}
