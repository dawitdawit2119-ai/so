import { MigrationInterface, QueryRunner } from "typeorm";

export class UnitConfiguration1753691914858 implements MigrationInterface {
	name = "UnitConfiguration1753691914858";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."organizations" ADD "is_government_organization" boolean NOT NULL DEFAULT true`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."organizations" DROP COLUMN "is_government_organization"`,
		);
	}
}
