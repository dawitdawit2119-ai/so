import { MigrationInterface, QueryRunner } from "typeorm";

export class PreferedLanguage1748593176765 implements MigrationInterface {
	name = "PreferedLanguage1748593176765";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" RENAME COLUMN "html" TO "is_current"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" ADD "user_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "prefered_language" character varying`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" DROP COLUMN "is_current"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ADD "is_current" boolean NOT NULL DEFAULT true`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" ADD CONSTRAINT "FK_43c3a5f6057b9ad0912e6b1e925" FOREIGN KEY ("user_id") REFERENCES "iam"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" DROP CONSTRAINT "FK_43c3a5f6057b9ad0912e6b1e925"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" DROP COLUMN "is_current"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ADD "is_current" text`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "prefered_language"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_collaborators" DROP COLUMN "user_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" RENAME COLUMN "is_current" TO "html"`,
		);
	}
}
