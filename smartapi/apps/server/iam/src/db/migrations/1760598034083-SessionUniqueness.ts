import { MigrationInterface, QueryRunner } from "typeorm";

export class SessionUniqueness1760598034083 implements MigrationInterface {
	name = "SessionUniqueness1760598034083";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."users" ADD "verified_by" character varying NOT NULL DEFAULT 'phone_number'`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."users" DROP COLUMN "verified_by"`,
		);
	}
}
