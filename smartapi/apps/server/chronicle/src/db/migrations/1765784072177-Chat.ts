import { MigrationInterface, QueryRunner } from "typeorm";

export class Chat1765784072177 implements MigrationInterface {
	name = "Chat1765784072177";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "chronicle"."chat" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "amharic_created_at" character varying, "amharic_updated_at" character varying, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "unit_id" uuid NOT NULL, "message" character varying NOT NULL, "sender_id" uuid NOT NULL, "recipient_id" uuid, "is_read" boolean NOT NULL DEFAULT false, "read_at" TIMESTAMP WITH TIME ZONE, "read_at_amharic" character varying, "plan_id" uuid, "employee_plan_id" uuid, "unit_Id" uuid, CONSTRAINT "PK_9d0b2ba74336710fd31154738a5" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."chat" ADD CONSTRAINT "FK_df0a488619ad52367a291fdd85a" FOREIGN KEY ("unit_Id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."chat" ADD CONSTRAINT "FK_1d34fd5a68009beec51eaf04703" FOREIGN KEY ("sender_id") REFERENCES "iam"."users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."chat" ADD CONSTRAINT "FK_c90fdea3fd7bf8f3ca31c384189" FOREIGN KEY ("recipient_id") REFERENCES "iam"."users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."chat" ADD CONSTRAINT "FK_973c0540865f039d78e03027b92" FOREIGN KEY ("plan_id") REFERENCES "performance"."plans"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."chat" ADD CONSTRAINT "FK_41b477d1e7441d2437119deb162" FOREIGN KEY ("employee_plan_id") REFERENCES "performance"."employee_plans"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "chronicle"."chat" DROP CONSTRAINT "FK_41b477d1e7441d2437119deb162"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."chat" DROP CONSTRAINT "FK_973c0540865f039d78e03027b92"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."chat" DROP CONSTRAINT "FK_c90fdea3fd7bf8f3ca31c384189"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."chat" DROP CONSTRAINT "FK_1d34fd5a68009beec51eaf04703"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."chat" DROP CONSTRAINT "FK_df0a488619ad52367a291fdd85a"`,
		);
		await queryRunner.query(`DROP TABLE "chronicle"."chat"`);
	}
}
