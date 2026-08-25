import { MigrationInterface, QueryRunner } from "typeorm";

export class PositionType1750654922619 implements MigrationInterface {
	name = "PositionType1750654922619";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."position_types" ADD "key" character varying NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_types" ADD CONSTRAINT "UQ_145bdba832a76240b15474c8c28" UNIQUE ("key")`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."position_types" DROP CONSTRAINT "UQ_145bdba832a76240b15474c8c28"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_types" DROP COLUMN "key"`,
		);
	}
}
