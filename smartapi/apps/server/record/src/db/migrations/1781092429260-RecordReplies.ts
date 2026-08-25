import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordReplies1781092429260 implements MigrationInterface {
	name = "RecordReplies1781092429260";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "record"."record_replies" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "record_id" uuid NOT NULL, "record_content_id" uuid NOT NULL, "comment" text, "employee_position_id" uuid NOT NULL, "delegator_employee_position_id" uuid, "position_id" uuid NOT NULL, "is_with_delegation" boolean NOT NULL DEFAULT false, "attachments" jsonb, "uploadedSuccessfully" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_08f619ebe431e27e9d206bea132" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_replies" ADD CONSTRAINT "FK_54864b4d5ce7b6afc8696a351f3" FOREIGN KEY ("record_id") REFERENCES "record"."records"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_replies" ADD CONSTRAINT "FK_7be4baf5ab2345eeb5dff5b5407" FOREIGN KEY ("record_content_id") REFERENCES "record"."record_contents"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_replies" ADD CONSTRAINT "FK_beef12120f633191b0634f9f591" FOREIGN KEY ("employee_position_id") REFERENCES "iam"."employee_positions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_replies" ADD CONSTRAINT "FK_220ab1739a6c6ebd6388a575afd" FOREIGN KEY ("delegator_employee_position_id") REFERENCES "iam"."employee_positions"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_replies" ADD CONSTRAINT "FK_706c0c6d7b3fda06a42bc3716ee" FOREIGN KEY ("position_id") REFERENCES "iam"."positions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_replies" DROP CONSTRAINT "FK_706c0c6d7b3fda06a42bc3716ee"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_replies" DROP CONSTRAINT "FK_220ab1739a6c6ebd6388a575afd"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_replies" DROP CONSTRAINT "FK_beef12120f633191b0634f9f591"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_replies" DROP CONSTRAINT "FK_7be4baf5ab2345eeb5dff5b5407"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_replies" DROP CONSTRAINT "FK_54864b4d5ce7b6afc8696a351f3"`,
		);
		await queryRunner.query(`DROP TABLE "record"."record_replies"`);
	}
}
