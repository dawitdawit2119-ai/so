import { MigrationInterface, QueryRunner } from "typeorm";

export class HeadersAndFooter1748070258096 implements MigrationInterface {
	name = "HeadersAndFooter1748070258096";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "iam"."headers" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "fileInfo" jsonb NOT NULL, "uploadedSuccessfully" boolean NOT NULL DEFAULT false, "isCurrent" boolean NOT NULL DEFAULT false, "name" jsonb NOT NULL, "unit_id" uuid, CONSTRAINT "PK_33a1a4f4fc672e41bdad5e217aa" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "iam"."footers" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "fileInfo" jsonb NOT NULL, "uploadedSuccessfully" boolean NOT NULL DEFAULT false, "isCurrent" boolean NOT NULL DEFAULT false, "name" jsonb NOT NULL, "unit_id" uuid, CONSTRAINT "PK_303ae395bd278e349e12e6fb86c" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."headers" ADD CONSTRAINT "FK_e9921dc6f61df8991523aeab053" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."footers" ADD CONSTRAINT "FK_298b0dd1efaf2958ef2633503a9" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."footers" DROP CONSTRAINT "FK_298b0dd1efaf2958ef2633503a9"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."headers" DROP CONSTRAINT "FK_e9921dc6f61df8991523aeab053"`,
		);
		await queryRunner.query(`DROP TABLE "iam"."footers"`);
		await queryRunner.query(`DROP TABLE "iam"."headers"`);
	}
}
