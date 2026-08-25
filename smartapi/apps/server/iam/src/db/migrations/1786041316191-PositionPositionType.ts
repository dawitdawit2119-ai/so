import { MigrationInterface, QueryRunner } from "typeorm";

export class PositionPositionType1786041316191 implements MigrationInterface {
	name = "PositionPositionType1786041316191";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "iam"."position_position_types" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "position_id" uuid NOT NULL, "position_type_id" uuid NOT NULL, CONSTRAINT "UQ_55ca48a5436daeffd90854903ac" UNIQUE ("position_id", "position_type_id"), CONSTRAINT "PK_26d9ea1a4bb4b73822d875b403c" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_position_position_types_position_type_id" ON "iam"."position_position_types" ("position_type_id") `,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_position_types" ADD CONSTRAINT "FK_673c1020397571e18a9fca0d7f9" FOREIGN KEY ("position_id") REFERENCES "iam"."positions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_position_types" ADD CONSTRAINT "FK_3c179cd82847b782b67000f2e78" FOREIGN KEY ("position_type_id") REFERENCES "iam"."position_types"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`INSERT INTO "iam"."position_position_types" ("position_id", "position_type_id") SELECT "id", "position_type_id" FROM "iam"."positions" WHERE "position_type_id" IS NOT NULL ON CONFLICT ("position_id", "position_type_id") DO NOTHING`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."position_position_types" DROP CONSTRAINT "FK_3c179cd82847b782b67000f2e78"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."position_position_types" DROP CONSTRAINT "FK_673c1020397571e18a9fca0d7f9"`,
		);
		await queryRunner.query(
			`DROP INDEX "iam"."IDX_position_position_types_position_type_id"`,
		);
		await queryRunner.query(`DROP TABLE "iam"."position_position_types"`);
	}
}
