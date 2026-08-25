import { MigrationInterface, QueryRunner } from "typeorm";

export class RecTemplate1770926399147 implements MigrationInterface {
	name = "RecTemplate1770926399147";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "dms"."document_templates" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "amharic_created_at" character varying, "amharic_updated_at" character varying, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "document_id" uuid NOT NULL, "name" jsonb NOT NULL, "document_type" character varying NOT NULL, "created_by_id" uuid, CONSTRAINT "PK_0372838b7b7cd3571aef80466d1" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."documents" ADD "is_template" boolean NOT NULL DEFAULT false`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_templates" ADD CONSTRAINT "FK_1d32fea01e958a78b61a1545054" FOREIGN KEY ("document_id") REFERENCES "dms"."documents"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_templates" ADD CONSTRAINT "FK_566ab03cd443a7e1ce6b667b376" FOREIGN KEY ("created_by_id") REFERENCES "iam"."employee_positions"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."document_templates" DROP CONSTRAINT "FK_566ab03cd443a7e1ce6b667b376"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_templates" DROP CONSTRAINT "FK_1d32fea01e958a78b61a1545054"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."documents" DROP COLUMN "is_template"`,
		);
		await queryRunner.query(`DROP TABLE "dms"."document_templates"`);
	}
}
