import { MigrationInterface, QueryRunner } from "typeorm";

export class IsSystemPermission1757326139740 implements MigrationInterface {
	name = "IsSystemPermission1757326139740";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."position_types" ADD "is_system" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."position_types" DROP COLUMN "is_system"`,
		);
	}
}
