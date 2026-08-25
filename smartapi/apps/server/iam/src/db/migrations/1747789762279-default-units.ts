import { MigrationInterface, QueryRunner } from "typeorm";

export class DefaultUnits1747789762279 implements MigrationInterface {
	name = "DefaultUnits1747789762279";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "iam"."default_units" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "key" text NOT NULL, "name" jsonb NOT NULL, "description" text NOT NULL, "organization_type_id" uuid, CONSTRAINT "UQ_11bcab4ba2d7405b8fc9fef9dd4" UNIQUE ("key", "organization_type_id"), CONSTRAINT "PK_b46dc388a538dced049a3a33e73" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."default_units" ADD CONSTRAINT "FK_e62e6f9687d5f74e1e34b973a01" FOREIGN KEY ("organization_type_id") REFERENCES "iam"."organization_types"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."default_units" DROP CONSTRAINT "FK_e62e6f9687d5f74e1e34b973a01"`,
		);
		await queryRunner.query(`DROP TABLE "iam"."default_units"`);
	}
}
