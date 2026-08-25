import { MigrationInterface, QueryRunner } from "typeorm";

export class RetentionPolicy1768641507780 implements MigrationInterface {
	name = "RetentionPolicy1768641507780";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "dms"."retention_rules" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "amharic_created_at" character varying, "amharic_updated_at" character varying, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" jsonb NOT NULL, "organizationId" character varying NOT NULL, "periodValue" integer NOT NULL, "periodUnit" character varying NOT NULL, "startFrom" character varying NOT NULL, "action" character varying NOT NULL, "documentType" character varying, "organization_id" uuid, CONSTRAINT "PK_95784069953cd8ee9296c6e947b" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."documents" ADD "retention_until" TIMESTAMP WITH TIME ZONE`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."documents" ADD "retention_rule_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."retention_rules" ADD CONSTRAINT "FK_e3e419ebf97c1d65664b15d2873" FOREIGN KEY ("organization_id") REFERENCES "iam"."organizations"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."documents" ADD CONSTRAINT "FK_af0bb9ec99a79fa7852ead9ab11" FOREIGN KEY ("retention_rule_id") REFERENCES "dms"."retention_rules"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."documents" DROP CONSTRAINT "FK_af0bb9ec99a79fa7852ead9ab11"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."retention_rules" DROP CONSTRAINT "FK_e3e419ebf97c1d65664b15d2873"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."documents" DROP COLUMN "retention_rule_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."documents" DROP COLUMN "retention_until"`,
		);
		await queryRunner.query(`DROP TABLE "dms"."retention_rules"`);
	}
}
