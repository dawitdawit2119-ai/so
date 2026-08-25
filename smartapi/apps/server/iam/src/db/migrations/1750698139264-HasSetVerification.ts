import { MigrationInterface, QueryRunner } from "typeorm";

export class HasSetVerification1750698139264 implements MigrationInterface {
	name = "HasSetVerification1750698139264";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."users" ADD "has_set_password" boolean NOT NULL DEFAULT false`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."users" DROP COLUMN "has_set_password"`,
		);
	}
}
