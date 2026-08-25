import { MigrationInterface, QueryRunner } from "typeorm";

export class EmployeePositionStatus1773082898585 implements MigrationInterface {
	name = "EmployeePositionStatus1773082898585";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" ADD "status" character varying NOT NULL DEFAULT 'APPROVED'`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" DROP COLUMN "status"`,
		);
	}
}
