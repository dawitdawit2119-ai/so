import { MigrationInterface, QueryRunner } from "typeorm";

export class OrderByReceivers1779129353798 implements MigrationInterface {
	name = "OrderByReceivers1779129353798";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_employees" ADD "order" integer NOT NULL DEFAULT '0'`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" ADD "order" integer NOT NULL DEFAULT '0'`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" DROP COLUMN "order"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_employees" DROP COLUMN "order"`,
		);
	}
}
