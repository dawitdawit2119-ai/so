import { MigrationInterface, QueryRunner } from "typeorm";

export class IncomingInstanceComments1781000000000
	implements MigrationInterface
{
	name = "IncomingInstanceComments1781000000000";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "record"."incoming_instance_comments" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "incoming_instance_id" uuid NOT NULL, "comment" text NOT NULL, CONSTRAINT "PK_incoming_instance_comments" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instance_comments" ADD CONSTRAINT "FK_incoming_instance_comments_instance" FOREIGN KEY ("incoming_instance_id") REFERENCES "record"."incoming_instances"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."incoming_instance_comments" DROP CONSTRAINT "FK_incoming_instance_comments_instance"`,
		);
		await queryRunner.query(`DROP TABLE "record"."incoming_instance_comments"`);
	}
}
