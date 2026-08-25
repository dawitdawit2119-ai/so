import { MigrationInterface, QueryRunner } from "typeorm";

export class UnitConfigWithTagBasedReferenceNumber1780577784355
	implements MigrationInterface
{
	name = "UnitConfigWithTagBasedReferenceNumber1780577784355";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_stamps" ADD "locale" character varying`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_stamps" DROP COLUMN "locale"`,
		);
	}
}
