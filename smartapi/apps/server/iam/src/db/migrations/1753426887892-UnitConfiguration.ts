import { MigrationInterface, QueryRunner } from "typeorm";

export class UnitConfiguration1753426887892 implements MigrationInterface {
	name = "UnitConfiguration1753426887892";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" ADD "rank" integer NOT NULL DEFAULT '0'`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`ALTER TABLE "iam"."positions" DROP COLUMN "rank"`);
	}
}
