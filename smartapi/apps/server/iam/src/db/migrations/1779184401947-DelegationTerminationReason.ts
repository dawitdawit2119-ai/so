import { MigrationInterface, QueryRunner } from "typeorm";

export class DelegationTerminationReason1779184401947
	implements MigrationInterface
{
	name = "DelegationTerminationReason1779184401947";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."delegation_termination_reasons" ADD "terminator_employee_position_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."delegation_termination_reasons" ADD CONSTRAINT "FK_eb8148fa3bb2477067a5fb82861" FOREIGN KEY ("terminator_employee_position_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."delegation_termination_reasons" DROP CONSTRAINT "FK_eb8148fa3bb2477067a5fb82861"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."delegation_termination_reasons" DROP COLUMN "terminator_employee_position_id"`,
		);
	}
}
