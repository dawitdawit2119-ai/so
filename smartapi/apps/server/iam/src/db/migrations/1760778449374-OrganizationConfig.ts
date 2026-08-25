import { MigrationInterface, QueryRunner } from "typeorm";

export class OrganizationConfig1760778449374 implements MigrationInterface {
	name = "OrganizationConfig1760778449374";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "iam"."organization_configurations" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "can_start_receiving_record" boolean NOT NULL DEFAULT true, "organization_id" uuid NOT NULL, "unit_id" uuid, CONSTRAINT "REL_d3fba3b1032cc83af7388f71f1" UNIQUE ("unit_id"), CONSTRAINT "PK_16b811ada36260e836cc168873d" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_configurations" ADD CONSTRAINT "FK_d3fba3b1032cc83af7388f71f13" FOREIGN KEY ("unit_id") REFERENCES "iam"."organizations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_configurations" DROP CONSTRAINT "FK_d3fba3b1032cc83af7388f71f13"`,
		);
		await queryRunner.query(`DROP TABLE "iam"."organization_configurations"`);
	}
}
