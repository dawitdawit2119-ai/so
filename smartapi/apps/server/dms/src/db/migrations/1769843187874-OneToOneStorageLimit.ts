import { MigrationInterface, QueryRunner } from "typeorm";

export class OneToOneStorageLimit1769843187874 implements MigrationInterface {
	name = "OneToOneStorageLimit1769843187874";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."unit_size_limits" ADD "organization_size_limit_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."position_size_limits" ADD "unit_size_limit_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."employee_position_size_limits" ADD "position_size_limit_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."unit_size_limits" ADD CONSTRAINT "FK_dd8e490cdd6984b4d9cc43d5b00" FOREIGN KEY ("organization_size_limit_id") REFERENCES "dms"."organization_size_limits"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."position_size_limits" ADD CONSTRAINT "FK_beb291b787d17c69510f6039e68" FOREIGN KEY ("unit_size_limit_id") REFERENCES "dms"."unit_size_limits"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."employee_position_size_limits" ADD CONSTRAINT "FK_4a5a81bf8295fe6899aa7a9c9cf" FOREIGN KEY ("position_size_limit_id") REFERENCES "dms"."position_size_limits"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."employee_position_size_limits" DROP CONSTRAINT "FK_4a5a81bf8295fe6899aa7a9c9cf"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."position_size_limits" DROP CONSTRAINT "FK_beb291b787d17c69510f6039e68"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."unit_size_limits" DROP CONSTRAINT "FK_dd8e490cdd6984b4d9cc43d5b00"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."employee_position_size_limits" DROP COLUMN "position_size_limit_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."position_size_limits" DROP COLUMN "unit_size_limit_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."unit_size_limits" DROP COLUMN "organization_size_limit_id"`,
		);
	}
}
