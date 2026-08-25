import { MigrationInterface, QueryRunner } from "typeorm";

export class Application1768638611737 implements MigrationInterface {
	name = "Application1768638611737";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "iam"."application" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" jsonb NOT NULL, "key" character varying NOT NULL, CONSTRAINT "UQ_5599827f1c826ab46034cba2af0" UNIQUE ("key"), CONSTRAINT "PK_569e0c3e863ebdf5f2408ee1670" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."permissions" ADD "application_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."permissions" ADD CONSTRAINT "FK_0c82bccac27c5f6189c35461d2f" FOREIGN KEY ("application_id") REFERENCES "iam"."application"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."permissions" DROP CONSTRAINT "FK_0c82bccac27c5f6189c35461d2f"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."permissions" DROP COLUMN "application_id"`,
		);
		await queryRunner.query(`DROP TABLE "iam"."application"`);
	}
}
