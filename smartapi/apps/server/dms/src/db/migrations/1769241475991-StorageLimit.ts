import { MigrationInterface, QueryRunner } from "typeorm";

export class StorageLimit1769241475991 implements MigrationInterface {
	name = "StorageLimit1769241475991";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "dms"."employee_position_size_limits" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "amharic_created_at" character varying, "amharic_updated_at" character varying, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "storage_limit_bytes" bigint NOT NULL DEFAULT '0', "storage_used_bytes" bigint NOT NULL DEFAULT '0', "employee_position_id" uuid NOT NULL, CONSTRAINT "UQ_f2f12b1f638ef017a136610ef98" UNIQUE ("employee_position_id"), CONSTRAINT "PK_71c7f772927a9b08684a3d32300" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "dms"."unit_size_limits" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "amharic_created_at" character varying, "amharic_updated_at" character varying, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "storage_limit_bytes" bigint NOT NULL DEFAULT '0', "storage_used_bytes" bigint NOT NULL DEFAULT '0', "unit_id" uuid NOT NULL, CONSTRAINT "UQ_9f680853597a2127bb312be945a" UNIQUE ("unit_id"), CONSTRAINT "PK_19560fdd68c47d294815bfdbfde" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "dms"."organization_size_limits" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "amharic_created_at" character varying, "amharic_updated_at" character varying, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "storage_limit_bytes" bigint NOT NULL DEFAULT '0', "storage_used_bytes" bigint NOT NULL DEFAULT '0', "organization_id" uuid NOT NULL, CONSTRAINT "UQ_6bc3f5e878e4ea5a52df85f9ad8" UNIQUE ("organization_id"), CONSTRAINT "PK_8f27c1f654c57df3af8a2e3260e" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "dms"."position_size_limits" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "amharic_created_at" character varying, "amharic_updated_at" character varying, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "storage_limit_bytes" bigint NOT NULL DEFAULT '0', "storage_used_bytes" bigint NOT NULL DEFAULT '0', "position_id" uuid NOT NULL, CONSTRAINT "UQ_4753c7f4e0e44657d8e6c7f5d5e" UNIQUE ("position_id"), CONSTRAINT "PK_6e285ce1372cbc53bfb7589d900" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "dms"."user_size_limits" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "amharic_created_at" character varying, "amharic_updated_at" character varying, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "storage_limit_bytes" bigint NOT NULL DEFAULT '0', "storage_used_bytes" bigint NOT NULL DEFAULT '0', "user_id" uuid NOT NULL, CONSTRAINT "UQ_870bcff06ce790d93b1a6b982c7" UNIQUE ("user_id"), CONSTRAINT "PK_f748505485fff15ec12714c990f" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."employee_position_size_limits" ADD CONSTRAINT "FK_f2f12b1f638ef017a136610ef98" FOREIGN KEY ("employee_position_id") REFERENCES "iam"."employee_positions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."unit_size_limits" ADD CONSTRAINT "FK_9f680853597a2127bb312be945a" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."organization_size_limits" ADD CONSTRAINT "FK_6bc3f5e878e4ea5a52df85f9ad8" FOREIGN KEY ("organization_id") REFERENCES "iam"."organizations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."position_size_limits" ADD CONSTRAINT "FK_4753c7f4e0e44657d8e6c7f5d5e" FOREIGN KEY ("position_id") REFERENCES "iam"."positions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."user_size_limits" ADD CONSTRAINT "FK_870bcff06ce790d93b1a6b982c7" FOREIGN KEY ("user_id") REFERENCES "iam"."users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."user_size_limits" DROP CONSTRAINT "FK_870bcff06ce790d93b1a6b982c7"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."position_size_limits" DROP CONSTRAINT "FK_4753c7f4e0e44657d8e6c7f5d5e"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."organization_size_limits" DROP CONSTRAINT "FK_6bc3f5e878e4ea5a52df85f9ad8"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."unit_size_limits" DROP CONSTRAINT "FK_9f680853597a2127bb312be945a"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."employee_position_size_limits" DROP CONSTRAINT "FK_f2f12b1f638ef017a136610ef98"`,
		);
		await queryRunner.query(`DROP TABLE "dms"."user_size_limits"`);
		await queryRunner.query(`DROP TABLE "dms"."position_size_limits"`);
		await queryRunner.query(`DROP TABLE "dms"."organization_size_limits"`);
		await queryRunner.query(`DROP TABLE "dms"."unit_size_limits"`);
		await queryRunner.query(`DROP TABLE "dms"."employee_position_size_limits"`);
	}
}
