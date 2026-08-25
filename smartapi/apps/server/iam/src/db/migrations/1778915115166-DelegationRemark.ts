import { MigrationInterface, QueryRunner } from "typeorm";

export class DelegationRemark1778915115166 implements MigrationInterface {
	name = "DelegationRemark1778915115166";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "iam"."delegation_termination_reasons" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "employee_position_id" uuid NOT NULL, "terminated_at" TIMESTAMP WITH TIME ZONE NOT NULL, "comment" text, CONSTRAINT "REL_498cf441c3b3663d1c6b01872b" UNIQUE ("employee_position_id"), CONSTRAINT "PK_9d2e940447154e9353d45c0fc11" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."delegation_termination_reasons" ADD CONSTRAINT "FK_498cf441c3b3663d1c6b01872b8" FOREIGN KEY ("employee_position_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."delegation_termination_reasons" DROP CONSTRAINT "FK_498cf441c3b3663d1c6b01872b8"`,
		);
		await queryRunner.query(
			`DROP TABLE "iam"."delegation_termination_reasons"`,
		);
	}
}
