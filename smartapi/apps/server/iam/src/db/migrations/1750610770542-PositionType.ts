import { MigrationInterface, QueryRunner } from "typeorm";

export class PositionType1750610770542 implements MigrationInterface {
	name = "PositionType1750610770542";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."position_type_permissions" ADD CONSTRAINT "UQ_330f1e52f2938d60606b93e3456" UNIQUE ("position_type_id", "permission_id")`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."position_type_permissions" DROP CONSTRAINT "UQ_330f1e52f2938d60606b93e3456"`,
		);
	}
}
