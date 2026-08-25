import { MigrationInterface, QueryRunner } from "typeorm";

export class IncomingInstanceCommentsCommentors1781010000000
	implements MigrationInterface
{
	name = "IncomingInstanceCommentsCommentors1781010000000";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instance_comments" ADD "commentor_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instance_comments" ADD "delegate_commenter_id" uuid`,
		);
		await queryRunner.query(
			`DELETE FROM "record"."incoming_instance_comments" WHERE "commentor_id" IS NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instance_comments" ALTER COLUMN "commentor_id" SET NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instance_comments" ADD CONSTRAINT "FK_incoming_instance_comments_commentor" FOREIGN KEY ("commentor_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instance_comments" ADD CONSTRAINT "FK_incoming_instance_comments_delegate_commenter" FOREIGN KEY ("delegate_commenter_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instance_comments" DROP CONSTRAINT "FK_incoming_instance_comments_delegate_commenter"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instance_comments" DROP CONSTRAINT "FK_incoming_instance_comments_commentor"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instance_comments" DROP COLUMN "delegate_commenter_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instance_comments" DROP COLUMN "commentor_id"`,
		);
	}
}
