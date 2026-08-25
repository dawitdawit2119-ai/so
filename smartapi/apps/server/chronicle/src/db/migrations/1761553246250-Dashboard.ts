import { MigrationInterface, QueryRunner } from "typeorm";

export class Dashboard1761553246250 implements MigrationInterface {
	name = "Dashboard1761553246250";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "chronicle"."metabase_dashboards" ADD "params" jsonb`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "chronicle"."metabase_dashboards" DROP COLUMN "params"`,
		);
	}
}
