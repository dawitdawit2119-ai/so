import { MigrationInterface, QueryRunner } from "typeorm";

export class MetabaseDashboardLocale1766127233447
	implements MigrationInterface
{
	name = "MetabaseDashboardLocale1766127233447";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "chronicle"."metabase_dashboards" ADD "locale" character varying NOT NULL DEFAULT 'am'`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "chronicle"."metabase_dashboards" DROP COLUMN "locale"`,
		);
	}
}
