import { MigrationInterface, QueryRunner } from "typeorm";

export class Notification1761140161359 implements MigrationInterface {
	name = "Notification1761140161359";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "chronicle"."notification_placeholders" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "notification_event_id" uuid NOT NULL, "key" jsonb NOT NULL, "name" jsonb NOT NULL, CONSTRAINT "UQ_e3f5ff93b98625e2cb5afca1778" UNIQUE ("key", "notification_event_id"), CONSTRAINT "PK_31c307c0cb18bc942f8eb73639d" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "chronicle"."notification_receiver_fields" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "notification_event_id" uuid NOT NULL, "key" character varying NOT NULL, "name" jsonb NOT NULL, CONSTRAINT "UQ_3082d338c2f300efc2d8fdbf363" UNIQUE ("key", "notification_event_id"), CONSTRAINT "PK_dd5b7e4449e60f0b9e2446aa985" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "chronicle"."notification_templates" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "unit_id" uuid, "notification_receiver_id" uuid, "notification_event_id" uuid, "name" jsonb NOT NULL, "subject" jsonb, "body" jsonb NOT NULL, "channel" character varying NOT NULL, CONSTRAINT "UQ_5b9a682db1a1c9cc5bd96712b25" UNIQUE ("unit_id", "notification_event_id", "notification_receiver_id", "channel"), CONSTRAINT "PK_76f0fc48b8d057d2ae7f3a2848a" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "chronicle"."notification_events" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "key" character varying NOT NULL, "name" jsonb, CONSTRAINT "UQ_e95214f418641f293fee1b3b7df" UNIQUE ("key"), CONSTRAINT "PK_5b828caf9bd52c7e580f5768b14" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "chronicle"."notification_receivers" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "unit_id" uuid, "unit_id_key" character varying, "notification_event_id" uuid NOT NULL, "send_email" boolean NOT NULL DEFAULT false, "send_sms" boolean NOT NULL DEFAULT false, "send_in_app" boolean NOT NULL DEFAULT false, "position_id" uuid, "position_type_id" uuid, "notification_receiver_field_id" uuid, "type" character varying NOT NULL, CONSTRAINT "UQ_05160f3c8859095e55d56e2999d" UNIQUE ("unit_id", "notification_event_id", "notification_receiver_field_id"), CONSTRAINT "UQ_95c47f316d03c5bb227daa3bef4" UNIQUE ("unit_id", "notification_event_id", "unit_id_key", "position_type_id"), CONSTRAINT "UQ_867fa1ea6f46929d5e9dcfab77d" UNIQUE ("unit_id", "notification_event_id", "position_id"), CONSTRAINT "PK_9b1a6578070c8037bcbd08060f4" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."notification_placeholders" ADD CONSTRAINT "FK_7400a97728985cb54986d0231aa" FOREIGN KEY ("notification_event_id") REFERENCES "chronicle"."notification_events"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."notification_receiver_fields" ADD CONSTRAINT "FK_b6e43d03c7f008c59579025e614" FOREIGN KEY ("notification_event_id") REFERENCES "chronicle"."notification_events"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."notification_templates" ADD CONSTRAINT "FK_6a7952955191c1675fe6fc0bb03" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."notification_templates" ADD CONSTRAINT "FK_5c6ca04e548b7c7fd44e3527288" FOREIGN KEY ("notification_receiver_id") REFERENCES "chronicle"."notification_receivers"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."notification_templates" ADD CONSTRAINT "FK_673416b1e15751ed30f319a889f" FOREIGN KEY ("notification_event_id") REFERENCES "chronicle"."notification_events"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."notification_receivers" ADD CONSTRAINT "FK_72ae670893e69396c713c3a500f" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."notification_receivers" ADD CONSTRAINT "FK_3b2263bd3f3d601d123818ee4cf" FOREIGN KEY ("notification_event_id") REFERENCES "chronicle"."notification_events"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."notification_receivers" ADD CONSTRAINT "FK_16e18b7e29f4413aa9328173af1" FOREIGN KEY ("position_id") REFERENCES "iam"."positions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."notification_receivers" ADD CONSTRAINT "FK_e1440351a4f5640cf81c563c114" FOREIGN KEY ("position_type_id") REFERENCES "iam"."position_types"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."notification_receivers" ADD CONSTRAINT "FK_8310e2a8589072604f262f5bbe3" FOREIGN KEY ("notification_receiver_field_id") REFERENCES "chronicle"."notification_receiver_fields"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "chronicle"."notification_receivers" DROP CONSTRAINT "FK_8310e2a8589072604f262f5bbe3"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."notification_receivers" DROP CONSTRAINT "FK_e1440351a4f5640cf81c563c114"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."notification_receivers" DROP CONSTRAINT "FK_16e18b7e29f4413aa9328173af1"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."notification_receivers" DROP CONSTRAINT "FK_3b2263bd3f3d601d123818ee4cf"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."notification_receivers" DROP CONSTRAINT "FK_72ae670893e69396c713c3a500f"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."notification_templates" DROP CONSTRAINT "FK_673416b1e15751ed30f319a889f"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."notification_templates" DROP CONSTRAINT "FK_5c6ca04e548b7c7fd44e3527288"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."notification_templates" DROP CONSTRAINT "FK_6a7952955191c1675fe6fc0bb03"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."notification_receiver_fields" DROP CONSTRAINT "FK_b6e43d03c7f008c59579025e614"`,
		);
		await queryRunner.query(
			`ALTER TABLE "chronicle"."notification_placeholders" DROP CONSTRAINT "FK_7400a97728985cb54986d0231aa"`,
		);
		await queryRunner.query(`DROP TABLE "chronicle"."notification_receivers"`);
		await queryRunner.query(`DROP TABLE "chronicle"."notification_events"`);
		await queryRunner.query(`DROP TABLE "chronicle"."notification_templates"`);
		await queryRunner.query(
			`DROP TABLE "chronicle"."notification_receiver_fields"`,
		);
		await queryRunner.query(
			`DROP TABLE "chronicle"."notification_placeholders"`,
		);
	}
}
