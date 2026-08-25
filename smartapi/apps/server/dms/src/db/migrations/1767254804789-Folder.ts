import { MigrationInterface, QueryRunner } from "typeorm";

export class Folder1767254804789 implements MigrationInterface {
	name = "Folder1767254804789";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "dms"."folders" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "amharic_created_at" character varying, "amharic_updated_at" character varying, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" jsonb NOT NULL, "slug" character varying NOT NULL, "organization_id" uuid NOT NULL, "unit_id" uuid NOT NULL, "initiator_id" uuid NOT NULL, "parent_id" uuid, CONSTRAINT "UQ_163adfca2a83d2a0d81d48d4e69" UNIQUE ("slug", "organization_id"), CONSTRAINT "PK_8578bd31b0e7f6d6c2480dbbca8" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."documents" ADD "folder_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."folders" ADD CONSTRAINT "FK_415f443ca3267e52f8008ba27cd" FOREIGN KEY ("organization_id") REFERENCES "iam"."organizations"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."folders" ADD CONSTRAINT "FK_1271b412a0313e92ab6367d37c7" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."folders" ADD CONSTRAINT "FK_938a930768697b6ece215667d8e" FOREIGN KEY ("parent_id") REFERENCES "dms"."folders"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."folders" ADD CONSTRAINT "FK_c312f52e8cc0995a05269b0811b" FOREIGN KEY ("initiator_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."documents" ADD CONSTRAINT "FK_e0ccba38ea80d444e2f4614d7cd" FOREIGN KEY ("folder_id") REFERENCES "dms"."folders"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."documents" DROP CONSTRAINT "FK_e0ccba38ea80d444e2f4614d7cd"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."folders" DROP CONSTRAINT "FK_c312f52e8cc0995a05269b0811b"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."folders" DROP CONSTRAINT "FK_938a930768697b6ece215667d8e"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."folders" DROP CONSTRAINT "FK_1271b412a0313e92ab6367d37c7"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."folders" DROP CONSTRAINT "FK_415f443ca3267e52f8008ba27cd"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."documents" DROP COLUMN "folder_id"`,
		);
		await queryRunner.query(`DROP TABLE "dms"."folders"`);
	}
}
