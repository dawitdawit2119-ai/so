import { MigrationInterface, QueryRunner } from "typeorm";

export class AllowedRecordReceiver1779785040207 implements MigrationInterface {
	name = "AllowedRecordReceiver1779785040207";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "record"."allowed_record_receivers" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "unit_id" uuid NOT NULL, "position_id" uuid NOT NULL, CONSTRAINT "UQ_f2078eb3a63de9942928cb8ba38" UNIQUE ("unit_id", "position_id"), CONSTRAINT "PK_88e495c097b99d716389c6e7836" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."allowed_record_receivers" ADD CONSTRAINT "FK_3be782f020407cf75d6ea759700" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."allowed_record_receivers" ADD CONSTRAINT "FK_f27284b55b561bd19c210f514b0" FOREIGN KEY ("position_id") REFERENCES "iam"."positions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."allowed_record_receivers" DROP CONSTRAINT "FK_f27284b55b561bd19c210f514b0"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."allowed_record_receivers" DROP CONSTRAINT "FK_3be782f020407cf75d6ea759700"`,
		);
		await queryRunner.query(`DROP TABLE "record"."allowed_record_receivers"`);
	}
}
