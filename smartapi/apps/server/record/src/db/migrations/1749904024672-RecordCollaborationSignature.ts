import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordCollaborationSignature1749904024672
	implements MigrationInterface
{
	name = "RecordCollaborationSignature1749904024672";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ADD "assignee_position_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" ADD "is_current" boolean NOT NULL DEFAULT false`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" DROP CONSTRAINT "FK_c3e7c11cdf5dbed6457362d6d91"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ALTER COLUMN "assignee_id" DROP NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ADD CONSTRAINT "FK_c3e7c11cdf5dbed6457362d6d91" FOREIGN KEY ("assignee_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ADD CONSTRAINT "FK_008700cceb4bff6e92175ebc23d" FOREIGN KEY ("assignee_position_id") REFERENCES "iam"."positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" DROP CONSTRAINT "FK_008700cceb4bff6e92175ebc23d"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" DROP CONSTRAINT "FK_c3e7c11cdf5dbed6457362d6d91"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ALTER COLUMN "assignee_id" SET NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ADD CONSTRAINT "FK_c3e7c11cdf5dbed6457362d6d91" FOREIGN KEY ("assignee_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" DROP COLUMN "is_current"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" DROP COLUMN "assignee_position_id"`,
		);
	}
}
