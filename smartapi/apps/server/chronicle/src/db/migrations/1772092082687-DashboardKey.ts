import { MigrationInterface, QueryRunner } from "typeorm";

export class DashboardKey1772092082687 implements MigrationInterface {
	name = "DashboardKey1772092082687";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "chronicle"."mime_types" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "value" character varying NOT NULL, "extension" character varying, "file_type_id" uuid NOT NULL, "is_active" boolean NOT NULL DEFAULT true, CONSTRAINT "UQ_3f1df7ddc42328b7bd1314030af" UNIQUE ("value"), CONSTRAINT "PK_e117a5c2f62a07771c16e4028a9" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_19cf24ead6ea25d445a05bd834" ON "chronicle"."mime_types" ("file_type_id") `,
		);
		await queryRunner.query(
			`CREATE TABLE "chronicle"."file_types" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "key" character varying NOT NULL, "label" character varying NOT NULL, "is_active" boolean NOT NULL DEFAULT true, CONSTRAINT "UQ_dc7b0e97f787fc9464b504d60d1" UNIQUE ("key"), CONSTRAINT "PK_46a1b5c6e75c5542f754741f33b" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."mime_types" ADD CONSTRAINT "FK_19cf24ead6ea25d445a05bd8347" FOREIGN KEY ("file_type_id") REFERENCES "chronicle"."file_types"("id") ON DELETE RESTRICT ON UPDATE CASCADE`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "chronicle"."mime_types" DROP CONSTRAINT "FK_19cf24ead6ea25d445a05bd8347"`,
		);
		await queryRunner.query(`DROP TABLE "chronicle"."file_types"`);
		await queryRunner.query(
			`DROP INDEX "chronicle"."IDX_19cf24ead6ea25d445a05bd834"`,
		);
		await queryRunner.query(`DROP TABLE "chronicle"."mime_types"`);
	}
}
