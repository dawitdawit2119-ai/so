import { MigrationInterface, QueryRunner } from "typeorm";

export class SessionUnique1761987182889 implements MigrationInterface {
	name = "SessionUnique1761987182889";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."sessions" DROP CONSTRAINT "UQ_baeef048f070e4a005a07446206"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."sessions" ADD CONSTRAINT "UQ_dd25cf00581d5f1ceaa8a8efbf6" UNIQUE ("user_id", "device")`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."sessions" DROP CONSTRAINT "UQ_dd25cf00581d5f1ceaa8a8efbf6"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."sessions" ADD CONSTRAINT "UQ_baeef048f070e4a005a07446206" UNIQUE ("email", "device")`,
		);
	}
}
