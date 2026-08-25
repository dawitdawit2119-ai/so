import { MigrationInterface, QueryRunner } from "typeorm";

export class SystemConfiguration1782989274986 implements MigrationInterface {
	name = "SystemConfiguration1782989274986";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "iam"."system_configurations" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "minimumPasswordLength" integer NOT NULL, "maximumPasswordLength" integer NOT NULL, "passwordExpiry" integer NOT NULL, "sessionTimeout" integer NOT NULL, CONSTRAINT "PK_9b5761d1315cd814c5df7b188bd" PRIMARY KEY ("id"))`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`DROP TABLE "iam"."system_configurations"`);
	}
}
