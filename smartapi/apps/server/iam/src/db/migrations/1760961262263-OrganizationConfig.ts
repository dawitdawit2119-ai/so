import { MigrationInterface, QueryRunner } from "typeorm";

export class OrganizationConfig1760961262263 implements MigrationInterface {
	name = "OrganizationConfig1760961262263";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_configurations" DROP CONSTRAINT "FK_d3fba3b1032cc83af7388f71f13"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_configurations" DROP CONSTRAINT "REL_d3fba3b1032cc83af7388f71f1"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_configurations" DROP COLUMN "unit_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_configurations" ADD CONSTRAINT "UQ_2af16739d2f7f4d81ce555f0864" UNIQUE ("organization_id")`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_configurations" ADD CONSTRAINT "FK_2af16739d2f7f4d81ce555f0864" FOREIGN KEY ("organization_id") REFERENCES "iam"."organizations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_configurations" DROP CONSTRAINT "FK_2af16739d2f7f4d81ce555f0864"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_configurations" DROP CONSTRAINT "UQ_2af16739d2f7f4d81ce555f0864"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_configurations" ADD "unit_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_configurations" ADD CONSTRAINT "REL_d3fba3b1032cc83af7388f71f1" UNIQUE ("unit_id")`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_configurations" ADD CONSTRAINT "FK_d3fba3b1032cc83af7388f71f13" FOREIGN KEY ("unit_id") REFERENCES "iam"."organizations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}
}
