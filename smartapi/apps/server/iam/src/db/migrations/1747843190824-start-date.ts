import { MigrationInterface, QueryRunner } from "typeorm";

export class StartDate1747843190824 implements MigrationInterface {
	name = "StartDate1747843190824";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" DROP CONSTRAINT "FK_8b4e811dcc2bb0dea7a5cd628d6"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" DROP CONSTRAINT "FK_1f97107ff3fd45a193d7d39761b"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" DROP COLUMN "project_id"`,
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
			`ALTER TABLE "iam"."employee_positions" ALTER COLUMN "start_date" DROP NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."projects" ALTER COLUMN "from" DROP NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" ADD CONSTRAINT "FK_1f97107ff3fd45a193d7d39761b" FOREIGN KEY ("position_id") REFERENCES "iam"."positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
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
			`ALTER TABLE "iam"."employee_positions" DROP CONSTRAINT "FK_1f97107ff3fd45a193d7d39761b"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."projects" ALTER COLUMN "from" SET NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" ALTER COLUMN "start_date" SET NOT NULL`,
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
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" ADD "project_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" ADD CONSTRAINT "FK_1f97107ff3fd45a193d7d39761b" FOREIGN KEY ("position_id") REFERENCES "iam"."positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" ADD CONSTRAINT "FK_8b4e811dcc2bb0dea7a5cd628d6" FOREIGN KEY ("project_id") REFERENCES "iam"."projects"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}
}
