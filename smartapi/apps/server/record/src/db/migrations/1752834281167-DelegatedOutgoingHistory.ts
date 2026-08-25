import { MigrationInterface, QueryRunner } from "typeorm";

export class DelegatedOutgoingHistory1752834281167
	implements MigrationInterface
{
	name = "DelegatedOutgoingHistory1752834281167";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" ADD "delegator_employee_position_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" ADD "is_with_delegation" boolean NOT NULL DEFAULT false`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" ADD CONSTRAINT "FK_9c4c524c73e5915d563f9beff8b" FOREIGN KEY ("delegator_employee_position_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" DROP CONSTRAINT "FK_9c4c524c73e5915d563f9beff8b"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" DROP COLUMN "is_with_delegation"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" DROP COLUMN "delegator_employee_position_id"`,
		);
	}
}
