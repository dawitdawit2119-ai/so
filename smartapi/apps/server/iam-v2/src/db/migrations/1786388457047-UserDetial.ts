import { MigrationInterface, QueryRunner } from "typeorm";

export class UserDetial1786388457047 implements MigrationInterface {
	name = "UserDetial1786388457047";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "iam"."user_details" ("created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT now(), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "displayName" character varying, "user_extension_id" uuid, CONSTRAINT "REL_8b48cd04897366dcdb08cf20e5" UNIQUE ("user_extension_id"), CONSTRAINT "PK_fb08394d3f499b9e441cab9ca51" PRIMARY KEY ("id"))`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_details" ADD CONSTRAINT "FK_8b48cd04897366dcdb08cf20e56" FOREIGN KEY ("user_extension_id") REFERENCES "iam"."users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."user_details" DROP CONSTRAINT "FK_8b48cd04897366dcdb08cf20e56"`,
		);
		await queryRunner.query(`DROP TABLE "iam"."user_details"`);
	}
}
