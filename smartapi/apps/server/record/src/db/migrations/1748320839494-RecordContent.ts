import { MigrationInterface, QueryRunner } from "typeorm";

export class RecordContent1748320839494 implements MigrationInterface {
	name = "RecordContent1748320839494";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "record"."record_signatures" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "signature_id" uuid NOT NULL, "record_content_id" uuid NOT NULL, CONSTRAINT "PK_3ab7755356382703a30a5b0d387" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "record"."record_receiver_employees" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "record_content_id" uuid NOT NULL, "employee_position_id" uuid NOT NULL, CONSTRAINT "PK_cf764292acc13577a9a8d78c7b2" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "record"."record_receiver_positions" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "record_content_id" uuid NOT NULL, "position_id" uuid NOT NULL, CONSTRAINT "PK_852dd150cb7909e4ae64abf9142" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "record"."record_stamps" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "stamp_id" uuid NOT NULL, "record_content_id" uuid NOT NULL, CONSTRAINT "PK_8049d8b76e78415dec9398e2486" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "record"."outgoing_instance" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "current_step_id" uuid NOT NULL, "history" jsonb NOT NULL DEFAULT '[]', "record_id" uuid NOT NULL, CONSTRAINT "REL_a9c86d593d42ce13dcb7c9403f" UNIQUE ("record_id"), CONSTRAINT "PK_e0585df36187b49e2cf1123f0b1" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" DROP COLUMN "to"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" DROP COLUMN "from"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ADD "version" integer NOT NULL DEFAULT '1'`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ADD "date" text`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ADD "seal_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ADD "sincerely_text" text`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "unit_id" uuid NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ALTER COLUMN "reference_number" DROP NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_signatures" ADD CONSTRAINT "FK_16c3d2db46ae9649c734fe20827" FOREIGN KEY ("signature_id") REFERENCES "iam"."employee_signatures"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_signatures" ADD CONSTRAINT "FK_778a54ad430707d6fb854294357" FOREIGN KEY ("record_content_id") REFERENCES "record"."record_contents"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_employees" ADD CONSTRAINT "FK_70a6f95549972c7de5aff5b500b" FOREIGN KEY ("record_content_id") REFERENCES "record"."record_contents"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_employees" ADD CONSTRAINT "FK_9068d31278234886c9ac09f5226" FOREIGN KEY ("employee_position_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" ADD CONSTRAINT "FK_59c117613a8dac7020f5e7eae77" FOREIGN KEY ("record_content_id") REFERENCES "record"."record_contents"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" ADD CONSTRAINT "FK_7f460903444ea0867a29a14e697" FOREIGN KEY ("position_id") REFERENCES "iam"."positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ADD CONSTRAINT "FK_c0b2ae8defe1f46e96a5d548213" FOREIGN KEY ("seal_id") REFERENCES "iam"."seals"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_stamps" ADD CONSTRAINT "FK_1e2ed35192d9e52f763829bc73c" FOREIGN KEY ("stamp_id") REFERENCES "iam"."employee_stamps"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_stamps" ADD CONSTRAINT "FK_057896c24aa974cd778c297ff26" FOREIGN KEY ("record_content_id") REFERENCES "record"."record_contents"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD CONSTRAINT "FK_7377885b6129edbe908136d8536" FOREIGN KEY ("unit_id") REFERENCES "iam"."units"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" ADD CONSTRAINT "FK_40a229873d80036ab4c2a35a885" FOREIGN KEY ("current_step_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" ADD CONSTRAINT "FK_a9c86d593d42ce13dcb7c9403f0" FOREIGN KEY ("record_id") REFERENCES "record"."records"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" DROP CONSTRAINT "FK_a9c86d593d42ce13dcb7c9403f0"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" DROP CONSTRAINT "FK_40a229873d80036ab4c2a35a885"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP CONSTRAINT "FK_7377885b6129edbe908136d8536"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_stamps" DROP CONSTRAINT "FK_057896c24aa974cd778c297ff26"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_stamps" DROP CONSTRAINT "FK_1e2ed35192d9e52f763829bc73c"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" DROP CONSTRAINT "FK_c0b2ae8defe1f46e96a5d548213"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" DROP CONSTRAINT "FK_7f460903444ea0867a29a14e697"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_positions" DROP CONSTRAINT "FK_59c117613a8dac7020f5e7eae77"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_employees" DROP CONSTRAINT "FK_9068d31278234886c9ac09f5226"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_receiver_employees" DROP CONSTRAINT "FK_70a6f95549972c7de5aff5b500b"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_signatures" DROP CONSTRAINT "FK_778a54ad430707d6fb854294357"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_signatures" DROP CONSTRAINT "FK_16c3d2db46ae9649c734fe20827"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ALTER COLUMN "reference_number" SET NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "unit_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" DROP COLUMN "sincerely_text"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" DROP COLUMN "seal_id"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" DROP COLUMN "date"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" DROP COLUMN "version"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ADD "from" text array NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_contents" ADD "to" text array NOT NULL`,
		);
		await queryRunner.query(`DROP TABLE "record"."outgoing_instance"`);
		await queryRunner.query(`DROP TABLE "record"."record_stamps"`);
		await queryRunner.query(`DROP TABLE "record"."record_receiver_positions"`);
		await queryRunner.query(`DROP TABLE "record"."record_receiver_employees"`);
		await queryRunner.query(`DROP TABLE "record"."record_signatures"`);
	}
}
