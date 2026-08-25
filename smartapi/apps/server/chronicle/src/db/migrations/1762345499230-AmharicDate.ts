import { MigrationInterface, QueryRunner } from "typeorm";

export class AmharicDate1762345499230 implements MigrationInterface {
	name = "AmharicDate1762345499230";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "chronicle"."theme" ADD "localize_value" jsonb`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."staff" ADD "amharic_created_at" character varying`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."staff" ADD "amharic_updated_at" character varying`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."news_category" ADD "amharic_created_at" character varying`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."news_category" ADD "amharic_updated_at" character varying`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."news" ADD "amharic_created_at" character varying`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."news" ADD "amharic_updated_at" character varying`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."goal" ADD "amharic_created_at" character varying`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."goal" ADD "amharic_updated_at" character varying`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."theme" ADD "amharic_created_at" character varying`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."theme" ADD "amharic_updated_at" character varying`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."social_media" ADD "amharic_created_at" character varying`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."social_media" ADD "amharic_updated_at" character varying`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."vision" ADD "amharic_created_at" character varying`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."vision" ADD "amharic_updated_at" character varying`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."contact_us" ADD "amharic_created_at" character varying`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."contact_us" ADD "amharic_updated_at" character varying`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "chronicle"."theme" DROP COLUMN "localize_value"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."contact_us" DROP COLUMN "amharic_updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."contact_us" DROP COLUMN "amharic_created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."vision" DROP COLUMN "amharic_updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."vision" DROP COLUMN "amharic_created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."social_media" DROP COLUMN "amharic_updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."social_media" DROP COLUMN "amharic_created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."theme" DROP COLUMN "amharic_updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."theme" DROP COLUMN "amharic_created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."goal" DROP COLUMN "amharic_updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."goal" DROP COLUMN "amharic_created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."news" DROP COLUMN "amharic_updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."news" DROP COLUMN "amharic_created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."news_category" DROP COLUMN "amharic_updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."news_category" DROP COLUMN "amharic_created_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."staff" DROP COLUMN "amharic_updated_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."staff" DROP COLUMN "amharic_created_at"`,
		);
	}
}
