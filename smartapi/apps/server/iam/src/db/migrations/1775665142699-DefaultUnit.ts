import { MigrationInterface, QueryRunner } from "typeorm";

export class DefaultUnit1775665142699 implements MigrationInterface {
	name = "DefaultUnit1775665142699";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "iam"."default_positions" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" jsonb NOT NULL, "key" text NOT NULL, "description" text NOT NULL, "rank" integer NOT NULL DEFAULT '0', "parent_id" uuid, "default_unit_id" uuid NOT NULL, CONSTRAINT "UQ_06247c59ab36b020356145e0596" UNIQUE ("key", "default_unit_id"), CONSTRAINT "PK_23f92c0ae6f70a3568f68af92bc" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" ADD CONSTRAINT "UQ_ee46f44eda7967e969bd17fee78" UNIQUE ("key", "unit_id")`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."default_positions" ADD CONSTRAINT "FK_d4183504b679cb1fe8f38638b14" FOREIGN KEY ("parent_id") REFERENCES "iam"."default_positions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."default_positions" ADD CONSTRAINT "FK_a97c101a8f1b5351ce152cbd544" FOREIGN KEY ("default_unit_id") REFERENCES "iam"."default_units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."default_positions" DROP CONSTRAINT "FK_a97c101a8f1b5351ce152cbd544"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."default_positions" DROP CONSTRAINT "FK_d4183504b679cb1fe8f38638b14"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" DROP CONSTRAINT "UQ_ee46f44eda7967e969bd17fee78"`,
		);
		await queryRunner.query(`DROP TABLE "iam"."default_positions"`);
	}
}
