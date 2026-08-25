import { MigrationInterface, QueryRunner } from "typeorm";

export class UnitAdmin1753855390034 implements MigrationInterface {
	name = "UnitAdmin1753855390034";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."users" ADD "is_phone_number_verified" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."users" DROP COLUMN "is_phone_number_verified"`,
		);
	}
}
