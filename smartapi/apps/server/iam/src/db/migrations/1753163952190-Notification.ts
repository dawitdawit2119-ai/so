import { MigrationInterface, QueryRunner } from "typeorm";

export class Notification1753163952190 implements MigrationInterface {
	name = "Notification1753163952190";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "iam"."notifications" ("createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "recipient_phone_number" text, "recipient_email" text, "recipient_name" text NOT NULL, "recipient_id" uuid, "channel" character varying NOT NULL, "subject" text NOT NULL, "appKey" text NOT NULL, "content" text, "metadata" json, "status" character varying NOT NULL DEFAULT 'PENDING', "errorMessage" character varying, "isSeen" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_6a72c3c0f683f6462415e653c3a" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."notifications" ADD CONSTRAINT "FK_5332a4daa46fd3f4e6625dd275d" FOREIGN KEY ("recipient_id") REFERENCES "iam"."users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."notifications" DROP CONSTRAINT "FK_5332a4daa46fd3f4e6625dd275d"`,
		);
		await queryRunner.query(`DROP TABLE "iam"."notifications"`);
	}
}
