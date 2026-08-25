import { MigrationInterface, QueryRunner } from "typeorm";

export class SuperUnitConfiguration1786784322656 implements MigrationInterface {
	name = "SuperUnitConfiguration1786784322656";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "iam"."super_unit_configurations" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "is_hr_approval_required" boolean NOT NULL DEFAULT false, "unit_id" uuid NOT NULL, CONSTRAINT "REL_87f2a1b5dde6b9d00a06b7c91a4" UNIQUE ("unit_id"), CONSTRAINT "PK_d401894aa1c7ad74b4454e7f58d" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."super_unit_configurations" ADD CONSTRAINT "FK_5d2a2913eec546776a05da19993" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."super_unit_configurations" DROP CONSTRAINT "FK_5d2a2913eec546776a05da19993"`,
		);
		await queryRunner.query(`DROP TABLE "iam"."super_unit_configurations"`);
	}
}
