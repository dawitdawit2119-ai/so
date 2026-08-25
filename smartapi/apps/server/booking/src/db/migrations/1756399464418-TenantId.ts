import { MigrationInterface, QueryRunner } from "typeorm";

export class TenantId1756399464418 implements MigrationInterface {
	name = "TenantId1756399464418";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "booking"."heritage_assets" ADD "isCurrent" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "booking"."heritage_assets" DROP COLUMN "isCurrent"`,
		);
	}
}
