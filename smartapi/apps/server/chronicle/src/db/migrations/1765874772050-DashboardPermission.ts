import { MigrationInterface, QueryRunner } from "typeorm";

export class DashboardPermission1765874772050 implements MigrationInterface {
	name = "DashboardPermission1765874772050";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "chronicle"."metabase_dashboards" DROP CONSTRAINT "FK_7c15f63af947464de450eba48ab"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."metabase_dashboards" ALTER COLUMN "permission_id" DROP NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."metabase_dashboards" ADD CONSTRAINT "FK_7c15f63af947464de450eba48ab" FOREIGN KEY ("permission_id") REFERENCES "iam"."permissions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "chronicle"."metabase_dashboards" DROP CONSTRAINT "FK_7c15f63af947464de450eba48ab"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."metabase_dashboards" ALTER COLUMN "permission_id" SET NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."metabase_dashboards" ADD CONSTRAINT "FK_7c15f63af947464de450eba48ab" FOREIGN KEY ("permission_id") REFERENCES "iam"."permissions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}
}
