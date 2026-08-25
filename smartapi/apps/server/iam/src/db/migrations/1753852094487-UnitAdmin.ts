import { MigrationInterface, QueryRunner } from "typeorm";

export class UnitAdmin1753852094487 implements MigrationInterface {
	name = "UnitAdmin1753852094487";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."user_roles" ADD "unit_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employees" DROP CONSTRAINT "FK_3d3bc4729062b93fb56b084d786"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employees" ALTER COLUMN "organization_id" DROP NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employees" ADD CONSTRAINT "FK_3d3bc4729062b93fb56b084d786" FOREIGN KEY ("organization_id") REFERENCES "iam"."organizations"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_roles" ADD CONSTRAINT "FK_dd3c114a87604e137ca5b322192" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."user_roles" DROP CONSTRAINT "FK_dd3c114a87604e137ca5b322192"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employees" DROP CONSTRAINT "FK_3d3bc4729062b93fb56b084d786"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employees" ALTER COLUMN "organization_id" SET NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employees" ADD CONSTRAINT "FK_3d3bc4729062b93fb56b084d786" FOREIGN KEY ("organization_id") REFERENCES "iam"."organizations"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_roles" DROP COLUMN "unit_id"`,
		);
	}
}
