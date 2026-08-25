import { MigrationInterface, QueryRunner } from "typeorm";

export class UserIdOnRecord1751347869270 implements MigrationInterface {
	name = "UserIdOnRecord1751347869270";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD "user_id" uuid`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" ADD CONSTRAINT "FK_27b2efc240866f140b8eb6ac554" FOREIGN KEY ("user_id") REFERENCES "iam"."users"("id") ON DELETE NO ACTION ON UPDATE CASCADE`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP CONSTRAINT "FK_27b2efc240866f140b8eb6ac554"`,
		);
		await queryRunner.query(
			`ALTER TABLE "record"."records" DROP COLUMN "user_id"`,
		);
	}
}
