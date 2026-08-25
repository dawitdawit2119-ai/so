import { MigrationInterface, QueryRunner } from "typeorm";

export class UnitConfiguration1753277034651 implements MigrationInterface {
	name = "UnitConfiguration1753277034651";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."notifications" ALTER COLUMN "recipient_name" DROP NOT NULL`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."notifications" ALTER COLUMN "recipient_name" SET NOT NULL`,
		);
	}
}
