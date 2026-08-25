import { MigrationInterface, QueryRunner } from "typeorm";

export class DirectRecordType1777445632694 implements MigrationInterface {
	name = "DirectRecordType1777445632694";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" ADD "can_create_direct_record" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."unit_configurations" DROP COLUMN "can_create_direct_record"`,
		);
	}
}
