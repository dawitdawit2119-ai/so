import { MigrationInterface, QueryRunner } from "typeorm";

export class AddGroupOrderToCCs1779275646539 implements MigrationInterface {
	name = "AddGroupOrderToCCs1779275646539";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_ccs" ADD "group_order" integer`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_non_smart_receivers" ADD "group_order" integer`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_non_smart_receivers" DROP COLUMN "group_order"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_ccs" DROP COLUMN "group_order"`,
		);
	}
}
