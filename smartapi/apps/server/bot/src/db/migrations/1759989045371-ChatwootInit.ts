import { MigrationInterface, QueryRunner } from "typeorm";

export class ChatwootInit1759989045371 implements MigrationInterface {
	name = "ChatwootInit1759989045371";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query("CREATE EXTENSION IF NOT EXISTS vector");
		await queryRunner.query(
			`CREATE TABLE "bot"."chatwoot_contacts" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "chatwoot_id" bigint NOT NULL, "name" character varying NOT NULL, "avatar" character varying, "type" character varying, "chatwoot_account_id" uuid, CONSTRAINT "UQ_f8e0194e6c6117f94d7c01c6181" UNIQUE ("chatwoot_id"), CONSTRAINT "PK_90482b9c7c23c317773ced1855c" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "bot"."chatwoot_contact_inboxes" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "chatwoot_id" bigint NOT NULL, "chatwoot_contact_id" uuid, "chatwoot_inbox_id" uuid, "source_id" character varying, "chatwoot_created_at" character varying, "chatwoot_updated_at" character varying, "hmac_verified" boolean, CONSTRAINT "UQ_64cc33e7745edc7c70e8b638fa8" UNIQUE ("chatwoot_id"), CONSTRAINT "PK_f6b4781da0138d1f371b55b2ef0" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "bot"."chatwoot_users" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "chatwoot_id" bigint NOT NULL, "name" character varying NOT NULL, "email" character varying, "type" character varying, CONSTRAINT "UQ_c6c59b27e3fb9700ab1538670ed" UNIQUE ("chatwoot_id"), CONSTRAINT "PK_76a15c88ae4bee1d0d486ea10d0" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "bot"."chatwoot_conversations" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "chatwoot_id" bigint NOT NULL, "additional_attributes" jsonb, "can_reply" boolean, "channel" character varying, "chatwoot_inbox_id" uuid, "chatwoot_contact_inbox_id" uuid, "chatwoot_sender_id" uuid, "chatwoot_assignee_id" uuid, "status" character varying, "unread_count" integer, "agent_last_seen_at" integer, "contact_last_seen_at" integer, "timestamp" integer, "chatwoot_account_id" uuid, CONSTRAINT "UQ_9cd79c78dd8d90cebd1b4271087" UNIQUE ("chatwoot_id"), CONSTRAINT "PK_ff61b3087d983fd8b8c2f24fede" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "bot"."chatwoot_inboxes" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "chatwoot_id" bigint NOT NULL, "name" character varying NOT NULL, "chatwoot_account_id" uuid, CONSTRAINT "UQ_89b0f98fde4c636636789144e7b" UNIQUE ("chatwoot_id"), CONSTRAINT "PK_4a73e38d73ef67c8e095716708b" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "bot"."chatwoot_accounts" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "chatwoot_id" bigint NOT NULL, "name" character varying NOT NULL, CONSTRAINT "UQ_2d7b9939944583cdfcdcb80f086" UNIQUE ("chatwoot_id"), CONSTRAINT "PK_d09ba835ae250ce348d3411d1ea" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "bot"."chatwoot_messages" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "tenant_id" uuid NOT NULL, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "chatwoot_id" bigint NOT NULL, "content" text NOT NULL, "message_type" character varying, "private" boolean, "source_id" character varying, "content_type" character varying, "content_attributes" jsonb, "chatwoot_sender_contact_id" uuid, "chatwoot_sender_user_id" uuid, "chatwoot_account_id" uuid, "chatwoot_conversation_id" uuid, "chatwoot_inbox_id" uuid, "embedding" vector(4096), CONSTRAINT "UQ_88ea4d0a5c648d110f595f8f90e" UNIQUE ("chatwoot_id"), CONSTRAINT "PK_0289672dfa3e00c9ab55af16d06" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "bot"."chatwoot_contacts" ADD CONSTRAINT "FK_6fc9ea04840e5d2595eb515a33f" FOREIGN KEY ("chatwoot_account_id") REFERENCES "bot"."chatwoot_accounts"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "bot"."chatwoot_contact_inboxes" ADD CONSTRAINT "FK_7287f87726f749110d0690d7c67" FOREIGN KEY ("chatwoot_contact_id") REFERENCES "bot"."chatwoot_contacts"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "bot"."chatwoot_contact_inboxes" ADD CONSTRAINT "FK_100429c25ed903184fc1ef5685a" FOREIGN KEY ("chatwoot_inbox_id") REFERENCES "bot"."chatwoot_inboxes"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "bot"."chatwoot_conversations" ADD CONSTRAINT "FK_367f927f761e4b369c02e790ee4" FOREIGN KEY ("chatwoot_inbox_id") REFERENCES "bot"."chatwoot_inboxes"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "bot"."chatwoot_conversations" ADD CONSTRAINT "FK_73f4793781ef7c32530574c1c7b" FOREIGN KEY ("chatwoot_contact_inbox_id") REFERENCES "bot"."chatwoot_contact_inboxes"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "bot"."chatwoot_conversations" ADD CONSTRAINT "FK_5e684b1aa51782e0eaa66338b36" FOREIGN KEY ("chatwoot_sender_id") REFERENCES "bot"."chatwoot_contacts"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "bot"."chatwoot_conversations" ADD CONSTRAINT "FK_b4949b9704a128f9f678c9264f8" FOREIGN KEY ("chatwoot_assignee_id") REFERENCES "bot"."chatwoot_users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "bot"."chatwoot_conversations" ADD CONSTRAINT "FK_09b856c971a6a8e18cee39265c3" FOREIGN KEY ("chatwoot_account_id") REFERENCES "bot"."chatwoot_accounts"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "bot"."chatwoot_inboxes" ADD CONSTRAINT "FK_5f7722f1836c4a03080429a3d90" FOREIGN KEY ("chatwoot_account_id") REFERENCES "bot"."chatwoot_accounts"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "bot"."chatwoot_messages" ADD CONSTRAINT "FK_94e37e6a8fbda62394aa776abed" FOREIGN KEY ("chatwoot_sender_contact_id") REFERENCES "bot"."chatwoot_contacts"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "bot"."chatwoot_messages" ADD CONSTRAINT "FK_051a3c1f4b95938a6062549100c" FOREIGN KEY ("chatwoot_sender_user_id") REFERENCES "bot"."chatwoot_users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "bot"."chatwoot_messages" ADD CONSTRAINT "FK_dc71ba325b3f8af582dbf0a644d" FOREIGN KEY ("chatwoot_account_id") REFERENCES "bot"."chatwoot_accounts"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "bot"."chatwoot_messages" ADD CONSTRAINT "FK_a6172a55963aa461d61519d4064" FOREIGN KEY ("chatwoot_conversation_id") REFERENCES "bot"."chatwoot_conversations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "bot"."chatwoot_messages" ADD CONSTRAINT "FK_f3936575bb2bf279c83b5fd8337" FOREIGN KEY ("chatwoot_inbox_id") REFERENCES "bot"."chatwoot_inboxes"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "bot"."chatwoot_messages" DROP CONSTRAINT "FK_f3936575bb2bf279c83b5fd8337"`,
		);
		await queryRunner.query(
			`ALTER TABLE "bot"."chatwoot_messages" DROP CONSTRAINT "FK_a6172a55963aa461d61519d4064"`,
		);
		await queryRunner.query(
			`ALTER TABLE "bot"."chatwoot_messages" DROP CONSTRAINT "FK_dc71ba325b3f8af582dbf0a644d"`,
		);
		await queryRunner.query(
			`ALTER TABLE "bot"."chatwoot_messages" DROP CONSTRAINT "FK_051a3c1f4b95938a6062549100c"`,
		);
		await queryRunner.query(
			`ALTER TABLE "bot"."chatwoot_messages" DROP CONSTRAINT "FK_94e37e6a8fbda62394aa776abed"`,
		);
		await queryRunner.query(
			`ALTER TABLE "bot"."chatwoot_inboxes" DROP CONSTRAINT "FK_5f7722f1836c4a03080429a3d90"`,
		);
		await queryRunner.query(
			`ALTER TABLE "bot"."chatwoot_conversations" DROP CONSTRAINT "FK_09b856c971a6a8e18cee39265c3"`,
		);
		await queryRunner.query(
			`ALTER TABLE "bot"."chatwoot_conversations" DROP CONSTRAINT "FK_b4949b9704a128f9f678c9264f8"`,
		);
		await queryRunner.query(
			`ALTER TABLE "bot"."chatwoot_conversations" DROP CONSTRAINT "FK_5e684b1aa51782e0eaa66338b36"`,
		);
		await queryRunner.query(
			`ALTER TABLE "bot"."chatwoot_conversations" DROP CONSTRAINT "FK_73f4793781ef7c32530574c1c7b"`,
		);
		await queryRunner.query(
			`ALTER TABLE "bot"."chatwoot_conversations" DROP CONSTRAINT "FK_367f927f761e4b369c02e790ee4"`,
		);
		await queryRunner.query(
			`ALTER TABLE "bot"."chatwoot_contact_inboxes" DROP CONSTRAINT "FK_100429c25ed903184fc1ef5685a"`,
		);
		await queryRunner.query(
			`ALTER TABLE "bot"."chatwoot_contact_inboxes" DROP CONSTRAINT "FK_7287f87726f749110d0690d7c67"`,
		);
		await queryRunner.query(
			`ALTER TABLE "bot"."chatwoot_contacts" DROP CONSTRAINT "FK_6fc9ea04840e5d2595eb515a33f"`,
		);
		await queryRunner.query(`DROP TABLE "bot"."chatwoot_messages"`);
		await queryRunner.query(`DROP TABLE "bot"."chatwoot_accounts"`);
		await queryRunner.query(`DROP TABLE "bot"."chatwoot_inboxes"`);
		await queryRunner.query(`DROP TABLE "bot"."chatwoot_conversations"`);
		await queryRunner.query(`DROP TABLE "bot"."chatwoot_users"`);
		await queryRunner.query(`DROP TABLE "bot"."chatwoot_contact_inboxes"`);
		await queryRunner.query(`DROP TABLE "bot"."chatwoot_contacts"`);
	}
}
