import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordCC1750230678306 implements MigrationInterface {
	name = "RecordCC1750230678306";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "record"."record_ccs" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "position_id" uuid, "unit_id" uuid, "cc_type" character varying NOT NULL, "record_content_id" uuid NOT NULL, CONSTRAINT "PK_e92f30a6d12c44161fb4534bfc0" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" DROP COLUMN "cc"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_ccs" ADD CONSTRAINT "FK_c44d4b17a746ddf09da10ef7d33" FOREIGN KEY ("position_id") REFERENCES "iam"."positions"("id") ON DELETE SET NULL ON UPDATE CASCADE`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_ccs" ADD CONSTRAINT "FK_752d519254689abc6de4268633c" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE SET NULL ON UPDATE CASCADE`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_ccs" ADD CONSTRAINT "FK_957569fc3d5b52f6ff502533fb9" FOREIGN KEY ("record_content_id") REFERENCES "record"."record_contents"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_ccs" DROP CONSTRAINT "FK_957569fc3d5b52f6ff502533fb9"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_ccs" DROP CONSTRAINT "FK_752d519254689abc6de4268633c"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_ccs" DROP CONSTRAINT "FK_c44d4b17a746ddf09da10ef7d33"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ADD "cc" text array`,
		);
		await queryRunner.query(`DROP TABLE "record"."record_ccs"`);
	}
}
