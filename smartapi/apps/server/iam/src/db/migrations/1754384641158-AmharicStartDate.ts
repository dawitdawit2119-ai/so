import { MigrationInterface, QueryRunner } from "typeorm";

export class AmharicStartDate1754384641158 implements MigrationInterface {
	name = "AmharicStartDate1754384641158";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."notifications" ADD "item_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."notifications" ADD "item_type" text`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."notifications" DROP COLUMN "item_type"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."notifications" DROP COLUMN "item_id"`,
		);
	}
}
