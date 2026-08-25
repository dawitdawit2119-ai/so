import { MigrationInterface, QueryRunner } from "typeorm";

export class AmharicStartDate1754294896194 implements MigrationInterface {
	name = "AmharicStartDate1754294896194";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" ADD "amharic_start_date" text`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" ADD "amharic_end_date" text`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."projects" ADD "amharic_from" text`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."projects" ADD "amharic_to" text`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."user_credentials" ADD "amharic_changed_at" text`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."user_credentials" DROP COLUMN "amharic_changed_at"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."projects" DROP COLUMN "amharic_to"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."projects" DROP COLUMN "amharic_from"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" DROP COLUMN "amharic_end_date"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."employee_positions" DROP COLUMN "amharic_start_date"`,
		);
	}
}
