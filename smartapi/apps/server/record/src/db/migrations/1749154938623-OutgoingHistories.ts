import { MigrationInterface, QueryRunner } from "typeorm";

export class OutgoingHistories1749154938623 implements MigrationInterface {
	name = "OutgoingHistories1749154938623";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "record"."outgoing_history" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "action" character varying NOT NULL, "version" integer NOT NULL, "comment" character varying, "employee_position_id" uuid NOT NULL, "record_id" uuid NOT NULL, "record_content_id" uuid NOT NULL, "outgoing_instance_id" uuid NOT NULL, CONSTRAINT "PK_a5890583ad72c55372db24a9ff1" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`CREATE TABLE "record"."record_attachments" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "record_content_id" uuid NOT NULL, "fileInfo" jsonb NOT NULL, "uploadedSuccessfully" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_4a65e3c34ee6d897be90c0ddb35" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" DROP COLUMN "history"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" ADD CONSTRAINT "FK_a1b24a1152d6e290595e602f476" FOREIGN KEY ("employee_position_id") REFERENCES "iam"."employee_positions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" ADD CONSTRAINT "FK_bde2aedeb3d2f56de407fc47c81" FOREIGN KEY ("record_id") REFERENCES "record"."records"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" ADD CONSTRAINT "FK_6a6a5fd71b4c82b35148d5042e3" FOREIGN KEY ("record_content_id") REFERENCES "record"."record_contents"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" ADD CONSTRAINT "FK_b1a41359b98dea7ea79d9b6323a" FOREIGN KEY ("outgoing_instance_id") REFERENCES "record"."outgoing_instance"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."record_attachments" ADD CONSTRAINT "FK_c1a8c8152ec574a483e3058c2ff" FOREIGN KEY ("record_content_id") REFERENCES "record"."record_contents"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."record_attachments" DROP CONSTRAINT "FK_c1a8c8152ec574a483e3058c2ff"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" DROP CONSTRAINT "FK_b1a41359b98dea7ea79d9b6323a"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" DROP CONSTRAINT "FK_6a6a5fd71b4c82b35148d5042e3"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" DROP CONSTRAINT "FK_bde2aedeb3d2f56de407fc47c81"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_history" DROP CONSTRAINT "FK_a1b24a1152d6e290595e602f476"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."outgoing_instance" ADD "history" jsonb NOT NULL DEFAULT '[]'`,
		);
		await queryRunner.query(`DROP TABLE "record"."record_attachments"`);
		await queryRunner.query(`DROP TABLE "record"."outgoing_history"`);
	}
}
