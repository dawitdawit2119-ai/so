import { MigrationInterface, QueryRunner } from "typeorm";

export class EmployeePositionChangeRequest1783021764932
	implements MigrationInterface
{
	name = "EmployeePositionChangeRequest1783021764932";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "iam"."employee_position_change_requests" (
				"id" uuid NOT NULL DEFAULT uuid_generate_v4(),
				"type" character varying NOT NULL,
				"status" character varying NOT NULL DEFAULT 'pending',
				"employee_id" uuid NOT NULL,
				"from_position_id" uuid,
				"to_position_id" uuid,
				"from_employee_position_id" uuid,
				"unit_id" uuid NOT NULL,
				"organization_id" uuid NOT NULL,
				"requested_by_user_id" uuid NOT NULL,
				"reviewed_by_user_id" uuid,
				"request_reason" text,
				"review_comment" text,
				"reviewed_at" TIMESTAMP WITH TIME ZONE,
				"amharic_reviewed_at" text,
				"resulting_employee_position_id" uuid,
				"metadata" jsonb,
				"created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
				"updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
				CONSTRAINT "PK_employee_position_change_requests" PRIMARY KEY ("id")
			)`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_position_change_requests" ADD CONSTRAINT "FK_epcr_employee" FOREIGN KEY ("employee_id") REFERENCES "iam"."employees"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_position_change_requests" ADD CONSTRAINT "FK_epcr_from_position" FOREIGN KEY ("from_position_id") REFERENCES "iam"."positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_position_change_requests" ADD CONSTRAINT "FK_epcr_to_position" FOREIGN KEY ("to_position_id") REFERENCES "iam"."positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_position_change_requests" ADD CONSTRAINT "FK_epcr_from_employee_position" FOREIGN KEY ("from_employee_position_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_position_change_requests" ADD CONSTRAINT "FK_epcr_unit" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_position_change_requests" ADD CONSTRAINT "FK_epcr_organization" FOREIGN KEY ("organization_id") REFERENCES "iam"."organizations"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_position_change_requests" ADD CONSTRAINT "FK_epcr_requested_by" FOREIGN KEY ("requested_by_user_id") REFERENCES "iam"."users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_position_change_requests" ADD CONSTRAINT "FK_epcr_reviewed_by" FOREIGN KEY ("reviewed_by_user_id") REFERENCES "iam"."users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_position_change_requests" ADD CONSTRAINT "FK_epcr_resulting_employee_position" FOREIGN KEY ("resulting_employee_position_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_epcr_status" ON "iam"."employee_position_change_requests" ("status")`,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_epcr_employee_id" ON "iam"."employee_position_change_requests" ("employee_id")`,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_epcr_organization_id" ON "iam"."employee_position_change_requests" ("organization_id")`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`DROP INDEX "iam"."IDX_epcr_organization_id"`);
		await queryRunner.query(`DROP INDEX "iam"."IDX_epcr_employee_id"`);
		await queryRunner.query(`DROP INDEX "iam"."IDX_epcr_status"`);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_position_change_requests" DROP CONSTRAINT "FK_epcr_resulting_employee_position"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_position_change_requests" DROP CONSTRAINT "FK_epcr_reviewed_by"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_position_change_requests" DROP CONSTRAINT "FK_epcr_requested_by"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_position_change_requests" DROP CONSTRAINT "FK_epcr_organization"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_position_change_requests" DROP CONSTRAINT "FK_epcr_unit"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_position_change_requests" DROP CONSTRAINT "FK_epcr_from_employee_position"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_position_change_requests" DROP CONSTRAINT "FK_epcr_to_position"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_position_change_requests" DROP CONSTRAINT "FK_epcr_from_position"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_position_change_requests" DROP CONSTRAINT "FK_epcr_employee"`,
		);
		await queryRunner.query(
			`DROP TABLE "iam"."employee_position_change_requests"`,
		);
	}
}
