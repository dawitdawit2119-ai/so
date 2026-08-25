import { MigrationInterface, QueryRunner } from "typeorm";

export class ActivateUser1750697440966 implements MigrationInterface {
	name = "ActivateUser1750697440966";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."users" ADD "is_active" boolean NOT NULL DEFAULT true`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."users" DROP COLUMN "is_active"`,
		);
	}
}
