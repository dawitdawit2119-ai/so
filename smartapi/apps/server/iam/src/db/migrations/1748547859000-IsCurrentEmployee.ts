import { MigrationInterface, QueryRunner } from "typeorm";

export class IsCurrentEmployee1748547859000 implements MigrationInterface {
	name = "IsCurrentEmployee1748547859000";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."employees" ADD "is_current" boolean NOT NULL DEFAULT true`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."employees" DROP COLUMN "is_current"`,
		);
	}
}
