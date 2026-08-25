import { MigrationInterface, QueryRunner } from "typeorm";

export class IncomingInstanceResponse1761562197801
	implements MigrationInterface
{
	name = "IncomingInstanceResponse1761562197801";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ADD "reassigned_at" TIMESTAMP WITH TIME ZONE`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ADD "amharic_reassigned_at" text`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ADD "responded_at" TIMESTAMP WITH TIME ZONE`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ADD "amharic_responded_at" text`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ADD "replied_at" TIMESTAMP WITH TIME ZONE`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" ADD "amharic_replied_at" text`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "in_reply_to_incoming_instance_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD CONSTRAINT "FK_dd104fb12ec9b97291f172c44cf" FOREIGN KEY ("in_reply_to_incoming_instance_id") REFERENCES "record"."incoming_instances"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP CONSTRAINT "FK_dd104fb12ec9b97291f172c44cf"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "in_reply_to_incoming_instance_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" DROP COLUMN "amharic_replied_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" DROP COLUMN "replied_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" DROP COLUMN "amharic_responded_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" DROP COLUMN "responded_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" DROP COLUMN "amharic_reassigned_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instances" DROP COLUMN "reassigned_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" DROP COLUMN "amharic_created_at"`,
		);
	}
}
