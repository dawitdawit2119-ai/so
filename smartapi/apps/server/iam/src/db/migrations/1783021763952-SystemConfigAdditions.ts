import { MigrationInterface, QueryRunner } from "typeorm";

export class SystemConfigAdditions1783021763952 implements MigrationInterface {
	name = "SystemConfigAdditions1783021763952";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."system_configurations" ADD "isDefaultPasswordEnabled" boolean NOT NULL DEFAULT false`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."system_configurations" ADD "defaultPassword" character varying`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."system_configurations" DROP COLUMN "defaultPassword"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."system_configurations" DROP COLUMN "isDefaultPasswordEnabled"`,
		);
	}
}
