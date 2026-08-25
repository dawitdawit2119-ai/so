import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordApprovedDate1757397131939 implements MigrationInterface {
	name = "RecordApprovedDate1757397131939";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "record"."record_common_remarks" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "unit_id" uuid, "remark" jsonb NOT NULL, "description" jsonb, CONSTRAINT "PK_3e0c11c69367f40729c49cfa258" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_common_remarks" ADD CONSTRAINT "FK_d29c5ccd096b18aaead362f3a9c" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_common_remarks" DROP CONSTRAINT "FK_d29c5ccd096b18aaead362f3a9c"`,
		);
		await queryRunner.query(`DROP TABLE "record"."record_common_remarks"`);
	}
}
