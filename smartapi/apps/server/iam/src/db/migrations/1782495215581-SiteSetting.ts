import { MigrationInterface, QueryRunner } from "typeorm";

export class SiteSetting1782495215581 implements MigrationInterface {
	name = "SiteSetting1782495215581";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "iam"."site_settings" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "site_id" uuid NOT NULL, "key" character varying NOT NULL, "display_name" character varying NOT NULL, "type" character varying NOT NULL DEFAULT 'value', "value" character varying, "metadata" jsonb, CONSTRAINT "PK_e4290e8371a166d7e066d131f6e" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "iam"."sites" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "deleted_at" TIMESTAMP, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" jsonb NOT NULL, "key" character varying NOT NULL, "domain" character varying NOT NULL, CONSTRAINT "UQ_9f5e8302b0fb055905d66f597b9" UNIQUE ("key"), CONSTRAINT "PK_4f5eccb1dfde10c9170502595a7" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."site_settings" ADD CONSTRAINT "FK_705b370fb82e1d77872d6b0afcc" FOREIGN KEY ("site_id") REFERENCES "iam"."sites"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."site_settings" DROP CONSTRAINT "FK_705b370fb82e1d77872d6b0afcc"`,
		);
		await queryRunner.query(`DROP TABLE "iam"."sites"`);
		await queryRunner.query(`DROP TABLE "iam"."site_settings"`);
	}
}
