import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordForwardRoute1781550426301 implements MigrationInterface {
	name = "RecordForwardRoute1781550426301";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "record"."record_forward_routes" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "current_position_id" uuid NOT NULL, "target_position_id" uuid NOT NULL, CONSTRAINT "UQ_7458db021d1082ac5025386f54c" UNIQUE ("current_position_id", "target_position_id"), CONSTRAINT "PK_3e4da58076c6fd8dbbeb43931bb" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_forward_routes" ADD CONSTRAINT "FK_b03e248104d29eadd352b9d017f" FOREIGN KEY ("current_position_id") REFERENCES "iam"."positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_forward_routes" ADD CONSTRAINT "FK_89765e6f36664f310d87cc063e5" FOREIGN KEY ("target_position_id") REFERENCES "iam"."positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_forward_routes" DROP CONSTRAINT "FK_89765e6f36664f310d87cc063e5"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_forward_routes" DROP CONSTRAINT "FK_b03e248104d29eadd352b9d017f"`,
		);
		await queryRunner.query(`DROP TABLE "record"."record_forward_routes"`);
	}
}
