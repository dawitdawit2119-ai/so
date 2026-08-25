import { MigrationInterface, QueryRunner } from "typeorm";

export class CreatedAt1756238459407 implements MigrationInterface {
	name = "CreatedAt1756238459407";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "record"."customer_complaints" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "full_name" text NOT NULL, "phone_number" text NOT NULL, "sub_city" text NOT NULL, "woreda" text NOT NULL, "house_number" text NOT NULL, "institution" text NOT NULL, "complaint_place" text NOT NULL, "complaint_detail" text NOT NULL, "desired_resolution" text NOT NULL, "fileInfo" jsonb, "uploadedSuccessfully" boolean NOT NULL DEFAULT false, "isCurrent" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_b1efdf34ead62e03adf2f5e2c7e" PRIMARY KEY ("id"))`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`DROP TABLE "record"."customer_complaints"`);
	}
}
