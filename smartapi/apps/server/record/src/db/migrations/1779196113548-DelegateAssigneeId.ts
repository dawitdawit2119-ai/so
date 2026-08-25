import { MigrationInterface, QueryRunner } from "typeorm";

export class DelegateAssigneeId1779196113548 implements MigrationInterface {
	name = "DelegateAssigneeId1779196113548";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ADD "delegate_assignee_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ADD CONSTRAINT "FK_851d34be67b6d18dfa68d14cf0b" FOREIGN KEY ("delegate_assignee_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" DROP CONSTRAINT "FK_851d34be67b6d18dfa68d14cf0b"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" DROP COLUMN "delegate_assignee_id"`,
		);
	}
}
