import { MigrationInterface, QueryRunner } from "typeorm";

export class CustomerComplaint1756910384294 implements MigrationInterface {
	name = "CustomerComplaint1756910384294";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."customer_complaints" ADD "access_number" text NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."customer_complaints" ADD CONSTRAINT "UQ_9f92b2f74bc19f13f799003b7c6" UNIQUE ("access_number")`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."customer_complaints" DROP CONSTRAINT "UQ_9f92b2f74bc19f13f799003b7c6"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."customer_complaints" DROP COLUMN "access_number"`,
		);
	}
}
