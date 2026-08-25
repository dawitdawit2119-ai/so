import { MigrationInterface, QueryRunner } from "typeorm";

export class SocialMedia1759409883770 implements MigrationInterface {
	name = "SocialMedia1759409883770";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "booking"."social_media_accounts" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "platform" character varying NOT NULL, "name" jsonb NOT NULL, "access_token" text, CONSTRAINT "PK_1d867fd935a03bb03d5d4c61a05" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."social_media_account_mappings" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "social_media_post_id" uuid NOT NULL, "social_media_account_id" uuid NOT NULL, "status" character varying NOT NULL DEFAULT 'pending', "platformPostId" character varying, "publishedAt" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_afcf07172939dc1c5c98538a840" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "booking"."social_media_posts" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "title" jsonb NOT NULL, "content" jsonb NOT NULL, "caption" jsonb, "scheduled_at" TIMESTAMP, "created_by_id" uuid NOT NULL, "fileInfo" jsonb, "uploadedSuccessfully" boolean NOT NULL DEFAULT false, "isCurrent" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_42e86de89a8229e933617cbe1f8" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."social_media_account_mappings" ADD CONSTRAINT "FK_3efa3171918870835e3fb21f99e" FOREIGN KEY ("social_media_post_id") REFERENCES "booking"."social_media_posts"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."social_media_account_mappings" ADD CONSTRAINT "FK_876359aec7b1fc56049aee60d46" FOREIGN KEY ("social_media_account_id") REFERENCES "booking"."social_media_accounts"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."social_media_posts" ADD CONSTRAINT "FK_bd126ac292a1f2b0889b229f679" FOREIGN KEY ("created_by_id") REFERENCES "iam"."users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "booking"."social_media_posts" DROP CONSTRAINT "FK_bd126ac292a1f2b0889b229f679"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."social_media_account_mappings" DROP CONSTRAINT "FK_876359aec7b1fc56049aee60d46"`,
		);
		await queryRunner.query(
			`ALTER TABLE "booking"."social_media_account_mappings" DROP CONSTRAINT "FK_3efa3171918870835e3fb21f99e"`,
		);
		await queryRunner.query(`DROP TABLE "booking"."social_media_posts"`);
		await queryRunner.query(
			`DROP TABLE "booking"."social_media_account_mappings"`,
		);
		await queryRunner.query(`DROP TABLE "booking"."social_media_accounts"`);
	}
}
