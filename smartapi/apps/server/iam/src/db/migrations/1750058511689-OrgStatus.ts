import { MigrationInterface, QueryRunner } from "typeorm";

export class OrgStatus1750058511689 implements MigrationInterface {
	name = "OrgStatus1750058511689";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" ADD "project_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" DROP CONSTRAINT "FK_a1a45c4bb41c74004bca1117e81"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" ADD CONSTRAINT "FK_cfbf55e26855320449bfd71f5ee" FOREIGN KEY ("project_id") REFERENCES "iam"."projects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" ADD CONSTRAINT "FK_a1a45c4bb41c74004bca1117e81" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);

		// CUSTOM
		await queryRunner.query(`DROP TABLE IF EXISTS "iam"."employee_projects"`);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" DROP CONSTRAINT "FK_a1a45c4bb41c74004bca1117e81"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" DROP CONSTRAINT "FK_cfbf55e26855320449bfd71f5ee"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" ADD CONSTRAINT "FK_a1a45c4bb41c74004bca1117e81" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" DROP COLUMN "project_id"`,
		);
	}
}
