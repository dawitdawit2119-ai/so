import { MigrationInterface, QueryRunner } from "typeorm";

export class EmployeeProject1747888964477 implements MigrationInterface {
	name = "EmployeeProject1747888964477";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" DROP CONSTRAINT "FK_8b4e811dcc2bb0dea7a5cd628d6"`,
		);
		await queryRunner.query(
			`CREATE TABLE "iam"."employee_project" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "is_current" boolean NOT NULL DEFAULT true, "start_date" TIMESTAMP WITH TIME ZONE, "end_date" TIMESTAMP WITH TIME ZONE, "employee_id" uuid NOT NULL, "project_id" uuid, CONSTRAINT "PK_25639ba1dad5b99d660d557a8ca" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" DROP COLUMN "project_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employees" DROP CONSTRAINT "FK_2d83c53c3e553a48dadb9722e38"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employees" ALTER COLUMN "user_id" SET NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_project" ADD CONSTRAINT "FK_f3f2bdd1467556e58c38d68129b" FOREIGN KEY ("employee_id") REFERENCES "iam"."employees"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_project" ADD CONSTRAINT "FK_15caa6a8166f1ddf2ed79001c71" FOREIGN KEY ("project_id") REFERENCES "iam"."projects"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employees" ADD CONSTRAINT "FK_2d83c53c3e553a48dadb9722e38" FOREIGN KEY ("user_id") REFERENCES "iam"."users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."employees" DROP CONSTRAINT "FK_2d83c53c3e553a48dadb9722e38"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_project" DROP CONSTRAINT "FK_15caa6a8166f1ddf2ed79001c71"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_project" DROP CONSTRAINT "FK_f3f2bdd1467556e58c38d68129b"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employees" ALTER COLUMN "user_id" DROP NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employees" ADD CONSTRAINT "FK_2d83c53c3e553a48dadb9722e38" FOREIGN KEY ("user_id") REFERENCES "iam"."users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" ADD "project_id" uuid`,
		);
		await queryRunner.query(`DROP TABLE "iam"."employee_project"`);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" ADD CONSTRAINT "FK_8b4e811dcc2bb0dea7a5cd628d6" FOREIGN KEY ("project_id") REFERENCES "iam"."projects"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}
}
