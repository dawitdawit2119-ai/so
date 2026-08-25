import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordViewer1761266547767 implements MigrationInterface {
	name = "RecordViewer1761266547767";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "record"."record_viewers" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "viewed_at" TIMESTAMP WITH TIME ZONE, "type" character varying NOT NULL, "user_id" character varying, "position_id" character varying, "record_id" character varying, "userId" uuid, "positionId" uuid, "recordId" uuid, CONSTRAINT "PK_52fa9a7a69f747d0b2ca7595d33" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_viewers" ADD CONSTRAINT "FK_4c454fc5c516255979b88dc0407" FOREIGN KEY ("userId") REFERENCES "iam"."users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_viewers" ADD CONSTRAINT "FK_afd2b2564313e276d966517316f" FOREIGN KEY ("positionId") REFERENCES "iam"."positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_viewers" ADD CONSTRAINT "FK_4d16042e65408b962f1e6549a10" FOREIGN KEY ("recordId") REFERENCES "record"."records"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_viewers" DROP CONSTRAINT "FK_4d16042e65408b962f1e6549a10"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_viewers" DROP CONSTRAINT "FK_afd2b2564313e276d966517316f"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_viewers" DROP CONSTRAINT "FK_4c454fc5c516255979b88dc0407"`,
		);
		await queryRunner.query(`DROP TABLE "record"."record_viewers"`);
	}
}
