import { MigrationInterface, QueryRunner } from "typeorm";

export class IsSuperAdmin1757920167527 implements MigrationInterface {
	name = "IsSuperAdmin1757920167527";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."organizations" ADD "is_super_admin" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."organizations" DROP COLUMN "is_super_admin"`,
		);
	}
}
