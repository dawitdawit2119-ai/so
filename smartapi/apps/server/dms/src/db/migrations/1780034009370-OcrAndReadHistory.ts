import { MigrationInterface, QueryRunner } from "typeorm";

export class OcrAndReadHistory1780034009370 implements MigrationInterface {
	name = "OcrAndReadHistory1780034009370";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "dms"."document_ocr" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "document_version_id" uuid NOT NULL, "ocr_text" text, "status" character varying(20) NOT NULL DEFAULT 'pending', "attempts" smallint NOT NULL DEFAULT '0', "language" character varying(10), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_d4503c58605e8fb0c2eea2c6988" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE INDEX "idx_document_ocr_version_id" ON "dms"."document_ocr" ("document_version_id") `,
		);
		await queryRunner.query(
			`CREATE TABLE "dms"."document_read_histories" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "amharic_created_at" character varying, "amharic_updated_at" character varying, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "document_id" uuid NOT NULL, "document_version_id" uuid, "user_id" character varying NOT NULL, "employee_position_id" character varying, CONSTRAINT "PK_b95df859216c5b1b8a4f9cb445d" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_dms_read_history_document_id" ON "dms"."document_read_histories" ("document_id") `,
		);
		await queryRunner.query(
			`CREATE INDEX "IDX_dms_read_history_user_id" ON "dms"."document_read_histories" ("user_id") `,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_versions" ADD "thumbnail_key" character varying(500)`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_versions" ADD "content_hash" character varying(64)`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_versions" ADD "ocr_language" character varying(10)`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" ADD "can_download" boolean NOT NULL DEFAULT true`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_ocr" ADD CONSTRAINT "FK_b487fe74327d1f2a8d36aa30d24" FOREIGN KEY ("document_version_id") REFERENCES "dms"."document_versions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_read_histories" ADD CONSTRAINT "FK_18af65a175c79cf9b11d4d6f08d" FOREIGN KEY ("document_id") REFERENCES "dms"."documents"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_read_histories" ADD CONSTRAINT "FK_f1e826425fbc3d5ca29f4607012" FOREIGN KEY ("document_version_id") REFERENCES "dms"."document_versions"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "dms"."document_read_histories" DROP CONSTRAINT "FK_f1e826425fbc3d5ca29f4607012"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_read_histories" DROP CONSTRAINT "FK_18af65a175c79cf9b11d4d6f08d"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_ocr" DROP CONSTRAINT "FK_b487fe74327d1f2a8d36aa30d24"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_collaborators" DROP COLUMN "can_download"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_versions" DROP COLUMN "ocr_language"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_versions" DROP COLUMN "content_hash"`,
		);
		await queryRunner.query(
			`ALTER TABLE "dms"."document_versions" DROP COLUMN "thumbnail_key"`,
		);
		await queryRunner.query(`DROP INDEX "dms"."IDX_dms_read_history_user_id"`);
		await queryRunner.query(
			`DROP INDEX "dms"."IDX_dms_read_history_document_id"`,
		);
		await queryRunner.query(`DROP TABLE "dms"."document_read_histories"`);
		await queryRunner.query(`DROP INDEX "dms"."idx_document_ocr_version_id"`);
		await queryRunner.query(`DROP TABLE "dms"."document_ocr"`);
	}
}
