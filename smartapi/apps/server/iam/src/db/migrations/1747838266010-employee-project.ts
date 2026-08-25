import { MigrationInterface, QueryRunner } from "typeorm";

export class EmployeeProject1747838266010 implements MigrationInterface {
	name = "EmployeeProject1747838266010";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" DROP CONSTRAINT "FK_1f97107ff3fd45a193d7d39761b"`,
		);
		await queryRunner.query(
			`CREATE TABLE "iam"."projects" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" jsonb NOT NULL, "key" character varying NOT NULL, "from" TIMESTAMP WITH TIME ZONE NOT NULL, "to" TIMESTAMP WITH TIME ZONE, "unit_id" uuid, "organization_id" uuid NOT NULL, CONSTRAINT "UQ_2bf5b294eb0ae6f4d6a59da72cd" UNIQUE ("key", "unit_id"), CONSTRAINT "PK_6271df0a7aed1d6c0691ce6ac50" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" DROP COLUMN "is_delegate"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" DROP COLUMN "position_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" ADD "is_delegate" boolean NOT NULL DEFAULT false`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" ADD "position_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" ADD "project_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" ADD CONSTRAINT "FK_1f97107ff3fd45a193d7d39761b" FOREIGN KEY ("position_id") REFERENCES "iam"."positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."projects" ADD CONSTRAINT "FK_05e6e8db066a4c8a68ab27acb65" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."projects" ADD CONSTRAINT "FK_585c8ce06628c70b70100bfb842" FOREIGN KEY ("organization_id") REFERENCES "iam"."organizations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" ADD CONSTRAINT "FK_8b4e811dcc2bb0dea7a5cd628d6" FOREIGN KEY ("project_id") REFERENCES "iam"."projects"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" DROP CONSTRAINT "FK_8b4e811dcc2bb0dea7a5cd628d6"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."projects" DROP CONSTRAINT "FK_585c8ce06628c70b70100bfb842"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."projects" DROP CONSTRAINT "FK_05e6e8db066a4c8a68ab27acb65"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" DROP CONSTRAINT "FK_1f97107ff3fd45a193d7d39761b"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" DROP COLUMN "project_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" DROP COLUMN "position_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" DROP COLUMN "is_delegate"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" ADD "position_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" ADD "is_delegate" boolean NOT NULL DEFAULT false`,
		);
		await queryRunner.query(`DROP TABLE "iam"."projects"`);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" ADD CONSTRAINT "FK_1f97107ff3fd45a193d7d39761b" FOREIGN KEY ("position_id") REFERENCES "iam"."positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}
}
