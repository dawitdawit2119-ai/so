import { MigrationInterface, QueryRunner } from "typeorm";

export class AddGroupOrderToReceiverUnits1779275700000
	implements MigrationInterface
{
	name = "AddGroupOrderToReceiverUnits1779275700000";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_units" ADD "group_order" integer`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_units" DROP COLUMN "group_order"`,
		);
	}
}
