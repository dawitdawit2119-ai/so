import { MigrationInterface, QueryRunner } from "typeorm";

export class OrganizationSeal1747731303757 implements MigrationInterface {
	name = "OrganizationSeal1747731303757";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_seals" DROP CONSTRAINT "FK_4b4a4dc52c1c8ce0a60c5e85663"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_seals" RENAME COLUMN "employee_id" TO "organization_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_seals" ADD CONSTRAINT "FK_2f09594fbdaae38bb024afdbcad" FOREIGN KEY ("organization_id") REFERENCES "iam"."organizations"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_seals" DROP CONSTRAINT "FK_2f09594fbdaae38bb024afdbcad"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_seals" RENAME COLUMN "organization_id" TO "employee_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_seals" ADD CONSTRAINT "FK_4b4a4dc52c1c8ce0a60c5e85663" FOREIGN KEY ("employee_id") REFERENCES "iam"."employees"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}
}
