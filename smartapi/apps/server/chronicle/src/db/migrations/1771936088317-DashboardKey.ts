import { MigrationInterface, QueryRunner } from "typeorm";

export class DashboardKey1771936088317 implements MigrationInterface {
	name = "DashboardKey1771936088317";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "chronicle"."metabase_dashboards" ADD "key" text`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."metabase_dashboards" ADD CONSTRAINT "UQ_779f29b7ee2406fe15262f0700f" UNIQUE ("key", "locale")`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "chronicle"."metabase_dashboards" DROP CONSTRAINT "UQ_779f29b7ee2406fe15262f0700f"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."metabase_dashboards" DROP COLUMN "key"`,
		);
	}
}
