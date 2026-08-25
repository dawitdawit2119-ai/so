import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordSequence1756309276776 implements MigrationInterface {
	name = "RecordSequence1756309276776";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "record"."record_sequences" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "count" integer NOT NULL DEFAULT '1', "year" integer NOT NULL, "unit_id" uuid NOT NULL, CONSTRAINT "UQ_d7ea7b6638de195258c988f7c04" UNIQUE ("year", "unit_id"), CONSTRAINT "PK_249e9ed5f93f73efb6ddcb9c491" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_sequences" ADD CONSTRAINT "FK_db5c1e105cf8f8276c5238c0e80" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_sequences" DROP CONSTRAINT "FK_db5c1e105cf8f8276c5238c0e80"`,
		);
		await queryRunner.query(`DROP TABLE "record"."record_sequences"`);
	}
}
