import { MigrationInterface, QueryRunner } from "typeorm";

export class FailedMigrations1756899356539 implements MigrationInterface {
	name = "FailedMigrations1756899356539";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "record"."failed_migrations" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" SERIAL NOT NULL, "sharepoint_record_id" character varying NOT NULL, "endpoint" character varying NOT NULL, "exception" jsonb NOT NULL, "payload" jsonb NOT NULL, CONSTRAINT "PK_4814406ec07f43996c29177221e" PRIMARY KEY ("id"))`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`DROP TABLE "record"."failed_migrations"`);
	}
}
