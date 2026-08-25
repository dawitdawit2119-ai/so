import { MigrationInterface, QueryRunner } from "typeorm";

export class DiscountPeriod1764244882395 implements MigrationInterface {
	name = "DiscountPeriod1764244882395";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "booking"."discount_periods" DROP COLUMN "localeEndDate"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."discount_periods" ADD "localeEndDate" jsonb`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "booking"."discount_periods" DROP COLUMN "localeEndDate"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."discount_periods" ADD "localeEndDate" TIMESTAMP WITH TIME ZONE`,
		);
	}
}
