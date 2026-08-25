import { MigrationInterface, QueryRunner } from "typeorm";

export class PositionType1750656967592 implements MigrationInterface {
	name = "PositionType1750656967592";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."employees" ADD "status" character varying NOT NULL DEFAULT 'pending'`,
		);
		await queryRunner.query(`ALTER TABLE "iam"."employees" ADD "name" jsonb`);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`ALTER TABLE "iam"."employees" DROP COLUMN "name"`);
		await queryRunner.query(
			`ALTER TABLE "iam"."employees" DROP COLUMN "status"`,
		);
	}
}
