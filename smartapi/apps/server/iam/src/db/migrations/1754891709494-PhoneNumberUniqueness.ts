import { MigrationInterface, QueryRunner } from "typeorm";

export class PhoneNumberUniqueness1754891709494 implements MigrationInterface {
	name = "PhoneNumberUniqueness1754891709494";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."users" ADD CONSTRAINT "UQ_17d1817f241f10a3dbafb169fd2" UNIQUE ("phone_number")`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."users" DROP CONSTRAINT "UQ_17d1817f241f10a3dbafb169fd2"`,
		);
	}
}
