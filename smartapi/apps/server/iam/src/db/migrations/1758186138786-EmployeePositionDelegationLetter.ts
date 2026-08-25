import { MigrationInterface, QueryRunner } from "typeorm";

export class EmployeePositionDelegationLetter1758186138786
	implements MigrationInterface
{
	name = "EmployeePositionDelegationLetter1758186138786";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" ADD "delegation_letter_id" uuid`,
		);
		// awaits queryRunner.query(
		// `ALTER TABLE "iam"."employee_positions" ADD CONSTRAINT "FK_82181264cc89ae3fccb457e2787" FOREIGN KEY ("delegation_letter_id") REFERENCES "record"."records"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		// );
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" DROP CONSTRAINT "FK_82181264cc89ae3fccb457e2787"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" DROP COLUMN "delegation_letter_id"`,
		);
	}
}
