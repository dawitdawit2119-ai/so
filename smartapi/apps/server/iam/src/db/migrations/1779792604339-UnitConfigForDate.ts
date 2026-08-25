import { MigrationInterface, QueryRunner } from "typeorm";

export class UnitConfigForDate1779792604339 implements MigrationInterface {
	name = "UnitConfigForDate1779792604339";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."position_type_configuration" ADD "can_receive_record" boolean NOT NULL DEFAULT true`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."position_type_configuration" DROP COLUMN "can_receive_record"`,
		);
	}
}
