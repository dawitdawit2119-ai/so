import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdateOnUsernaem1747465735585 implements MigrationInterface {
	name = "UpdateOnUsernaem1747465735585";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."employees" DROP CONSTRAINT "UQ_31358a1a133482b25fe81b021eb"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employees" DROP COLUMN "username"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."users" ADD "username" character varying NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."users" ADD CONSTRAINT "UQ_fe0bb3f6520ee0469504521e710" UNIQUE ("username")`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."users" ADD "user_type" character varying NOT NULL DEFAULT 'employee'`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."users" ADD "status" character varying NOT NULL DEFAULT 'pending'`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`ALTER TABLE "iam"."users" DROP COLUMN "status"`);
		await queryRunner.query(
			`ALTER TABLE "iam"."users" DROP COLUMN "user_type"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."users" DROP CONSTRAINT "UQ_fe0bb3f6520ee0469504521e710"`,
		);
		await queryRunner.query(`ALTER TABLE "iam"."users" DROP COLUMN "username"`);
		await queryRunner.query(
			`ALTER TABLE "iam"."employees" ADD "username" character varying NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employees" ADD CONSTRAINT "UQ_31358a1a133482b25fe81b021eb" UNIQUE ("username")`,
		);
	}
}
