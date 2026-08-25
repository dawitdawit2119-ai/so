import { MigrationInterface, QueryRunner } from "typeorm";

export class CanReceiveRecord1758679696895 implements MigrationInterface {
	name = "CanReceiveRecord1758679696895";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."position_configurations" RENAME COLUMN "can_create_record" TO "can_receive_record"`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."position_configurations" RENAME COLUMN "can_receive_record" TO "can_create_record"`,
		);
	}
}
