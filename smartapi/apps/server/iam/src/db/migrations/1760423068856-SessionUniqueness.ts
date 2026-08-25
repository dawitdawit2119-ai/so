import { MigrationInterface, QueryRunner } from "typeorm";

export class SessionUniqueness1760423068856 implements MigrationInterface {
	name = "SessionUniqueness1760423068856";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`DELETE FROM "iam"."sessions"`);
		await queryRunner.query(
			`ALTER TABLE "iam"."sessions" ADD CONSTRAINT "UQ_baeef048f070e4a005a07446206" UNIQUE ("email", "device")`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."sessions" DROP CONSTRAINT "UQ_baeef048f070e4a005a07446206"`,
		);
	}
}
