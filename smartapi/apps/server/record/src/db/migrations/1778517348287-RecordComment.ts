import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordComment1778517348287 implements MigrationInterface {
	name = "RecordComment1778517348287";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "record"."record_collaborator_comments" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "amharic_created_at" character varying, "amharic_updated_at" character varying, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "record_id" uuid NOT NULL, "comment" text NOT NULL, "record_collaborator_id" uuid NOT NULL, "version" integer, CONSTRAINT "PK_d3ccfffaea24bca1d73dcff1716" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborator_comments" ADD CONSTRAINT "FK_ff8851fdf97548aa69b47d6baf3" FOREIGN KEY ("record_id") REFERENCES "record"."records"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborator_comments" ADD CONSTRAINT "FK_f9f919bfc4647236b2e8dcae3b5" FOREIGN KEY ("record_collaborator_id") REFERENCES "record"."record_collaborators"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborator_comments" DROP CONSTRAINT "FK_f9f919bfc4647236b2e8dcae3b5"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborator_comments" DROP CONSTRAINT "FK_ff8851fdf97548aa69b47d6baf3"`,
		);
		await queryRunner.query(
			`DROP TABLE "record"."record_collaborator_comments"`,
		);
	}
}
