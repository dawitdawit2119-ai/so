import { MigrationInterface, QueryRunner } from "typeorm";

export class Link1762350491599 implements MigrationInterface {
	name = "Link1762350491599";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "chronicle"."link" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "amharic_created_at" character varying, "amharic_updated_at" character varying, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "unit_id" uuid NOT NULL, "label" jsonb, "description" jsonb, "link" character varying NOT NULL, "is_active" boolean NOT NULL DEFAULT true, "unit_Id" uuid, CONSTRAINT "PK_26206fb7186da72fbb9eaa3fac9" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."link" ADD CONSTRAINT "FK_de9c40dae0dda9b4be3a03c1565" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."news_category" DROP CONSTRAINT "FK_6bd28a0273a7d89d514577c8c13"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."news" DROP CONSTRAINT "FK_f90d12a820800a57ac436806404"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."goal" DROP CONSTRAINT "FK_b9bef26aadb5c719df2b340d7fe"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."theme" DROP CONSTRAINT "FK_98e2ea5a2f405315dc3d4d896f7"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."social_media" DROP CONSTRAINT "FK_0d6b6a12ba666094f27fce13dec"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."vision" DROP CONSTRAINT "FK_375d34dd6e1472aa3ef36027e15"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."link" DROP CONSTRAINT "FK_de9c40dae0dda9b4be3a03c1565"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."news_category" DROP COLUMN "unit_Id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."news" DROP COLUMN "unit_Id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."goal" DROP COLUMN "unit_Id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."theme" DROP COLUMN "unit_Id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."social_media" DROP COLUMN "unit_Id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."vision" DROP COLUMN "unit_Id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."link" DROP COLUMN "unit_Id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."news_category" ADD CONSTRAINT "FK_9e2aa6b9f4dc3a23e06f79477f9" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."news" ADD CONSTRAINT "FK_26c41c072ac6d0456a62ee82b30" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."goal" ADD CONSTRAINT "FK_63c6aabd6a922755e02a504e51e" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."theme" ADD CONSTRAINT "FK_4f1fc076582c88e56b458cefdfd" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."social_media" ADD CONSTRAINT "FK_2b8eadfe74312ff4e9b473f3166" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."vision" ADD CONSTRAINT "FK_3550763ba66298cb4f0a11ce55a" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."link" ADD CONSTRAINT "FK_38d3ddfcd20e75e15104c3f0a51" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "chronicle"."link" DROP CONSTRAINT "FK_de9c40dae0dda9b4be3a03c1565"`,
		);
		await queryRunner.query(`DROP TABLE "chronicle"."link"`);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."link" DROP CONSTRAINT "FK_38d3ddfcd20e75e15104c3f0a51"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."vision" DROP CONSTRAINT "FK_3550763ba66298cb4f0a11ce55a"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."social_media" DROP CONSTRAINT "FK_2b8eadfe74312ff4e9b473f3166"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."theme" DROP CONSTRAINT "FK_4f1fc076582c88e56b458cefdfd"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."goal" DROP CONSTRAINT "FK_63c6aabd6a922755e02a504e51e"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."news" DROP CONSTRAINT "FK_26c41c072ac6d0456a62ee82b30"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."news_category" DROP CONSTRAINT "FK_9e2aa6b9f4dc3a23e06f79477f9"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."link" ADD "unit_Id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."vision" ADD "unit_Id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."social_media" ADD "unit_Id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."theme" ADD "unit_Id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."goal" ADD "unit_Id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."news" ADD "unit_Id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."news_category" ADD "unit_Id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."link" ADD CONSTRAINT "FK_de9c40dae0dda9b4be3a03c1565" FOREIGN KEY ("unit_Id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."vision" ADD CONSTRAINT "FK_375d34dd6e1472aa3ef36027e15" FOREIGN KEY ("unit_Id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."social_media" ADD CONSTRAINT "FK_0d6b6a12ba666094f27fce13dec" FOREIGN KEY ("unit_Id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."theme" ADD CONSTRAINT "FK_98e2ea5a2f405315dc3d4d896f7" FOREIGN KEY ("unit_Id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."goal" ADD CONSTRAINT "FK_b9bef26aadb5c719df2b340d7fe" FOREIGN KEY ("unit_Id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."news" ADD CONSTRAINT "FK_f90d12a820800a57ac436806404" FOREIGN KEY ("unit_Id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."news_category" ADD CONSTRAINT "FK_6bd28a0273a7d89d514577c8c13" FOREIGN KEY ("unit_Id") REFERENCES "iam"."units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}
}
