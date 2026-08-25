import { MigrationInterface, QueryRunner } from "typeorm";

export class UserPhoneNumber1751521711029 implements MigrationInterface {
	name = "UserPhoneNumber1751521711029";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."users" ADD "phone_number" character varying`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."users" ADD CONSTRAINT "UQ_17d1817f241f10a3dbafb169fd2" UNIQUE ("phone_number")`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."users" DROP CONSTRAINT "UQ_17d1817f241f10a3dbafb169fd2"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."users" DROP COLUMN "phone_number"`,
		);
	}
}
