import { MigrationInterface, QueryRunner } from "typeorm";

export class GlobalConfigs1761935395073 implements MigrationInterface {
	name = "GlobalConfigs1761935395073";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "iam"."unit_global_configurations" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "number_of_sub_units" integer, "number_of_employees_per_unit" integer, "unit_id" uuid NOT NULL, CONSTRAINT "REL_f803c0236bb87e46e5c78be9d3" UNIQUE ("unit_id"), CONSTRAINT "PK_d056b53c47e85bb697b8d9a242a" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "iam"."organization_global_configurations" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "numberOfSubOrganizations" integer, "numberOfEmployeesPerOrganization" integer, "organization_id" uuid NOT NULL, CONSTRAINT "REL_80e606e32f71ba8f8ba0ceb3d7" UNIQUE ("organization_id"), CONSTRAINT "PK_a7e9fd2a8c4d60223651f55e7a7" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_global_configurations" ADD CONSTRAINT "FK_f803c0236bb87e46e5c78be9d33" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_global_configurations" ADD CONSTRAINT "FK_80e606e32f71ba8f8ba0ceb3d72" FOREIGN KEY ("organization_id") REFERENCES "iam"."organizations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_global_configurations" DROP CONSTRAINT "FK_80e606e32f71ba8f8ba0ceb3d72"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_global_configurations" DROP CONSTRAINT "FK_f803c0236bb87e46e5c78be9d33"`,
		);
		await queryRunner.query(
			`DROP TABLE "iam"."organization_global_configurations"`,
		);
		await queryRunner.query(`DROP TABLE "iam"."unit_global_configurations"`);
	}
}
