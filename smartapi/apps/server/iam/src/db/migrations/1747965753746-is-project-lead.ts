import { MigrationInterface, QueryRunner } from "typeorm";

export class IsProjectLead1747965753746 implements MigrationInterface {
	name = "IsProjectLead1747965753746";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_project" ADD "is_project_lead" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_project" DROP COLUMN "is_project_lead"`,
		);
	}
}
