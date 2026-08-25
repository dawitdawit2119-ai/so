import { MigrationInterface, QueryRunner } from "typeorm";

export class BranchAndWoreda1747727523324 implements MigrationInterface {
	name = "BranchAndWoreda1747727523324";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_stamps" DROP CONSTRAINT "FK_0d1cd7dc9f7bc876b167a5a1020"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_stamps" RENAME COLUMN "employee_id" TO "employee_position_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" ADD "is_current" boolean NOT NULL DEFAULT true`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" ADD "start_date" TIMESTAMP WITH TIME ZONE NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" ADD "end_date" TIMESTAMP WITH TIME ZONE`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_stamps" ALTER COLUMN "employee_position_id" SET NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" DROP CONSTRAINT "FK_b9d6de5429943d29147024bfe2f"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" ALTER COLUMN "unit_id" DROP NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_stamps" ADD CONSTRAINT "FK_cb40752f29f94ab849672184a0d" FOREIGN KEY ("employee_position_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" ADD CONSTRAINT "FK_b9d6de5429943d29147024bfe2f" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" DROP CONSTRAINT "FK_b9d6de5429943d29147024bfe2f"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_stamps" DROP CONSTRAINT "FK_cb40752f29f94ab849672184a0d"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" ALTER COLUMN "unit_id" SET NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" ADD CONSTRAINT "FK_b9d6de5429943d29147024bfe2f" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_stamps" ALTER COLUMN "employee_position_id" DROP NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" DROP COLUMN "end_date"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" DROP COLUMN "start_date"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" DROP COLUMN "is_current"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_stamps" RENAME COLUMN "employee_position_id" TO "employee_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_stamps" ADD CONSTRAINT "FK_0d1cd7dc9f7bc876b167a5a1020" FOREIGN KEY ("employee_id") REFERENCES "iam"."employees"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}
}
