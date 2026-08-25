import { MigrationInterface, QueryRunner } from "typeorm";

export class OrgConfigForNumberOfUnits1772033321239
	implements MigrationInterface
{
	name = "OrgConfigForNumberOfUnits1772033321239";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_configurations" ADD "can_create_branch_by_itself" boolean NOT NULL DEFAULT false`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_configurations" ADD "maximum_number_of_units" integer`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_configurations" DROP COLUMN "maximum_number_of_units"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_configurations" DROP COLUMN "can_create_branch_by_itself"`,
		);
	}
}
