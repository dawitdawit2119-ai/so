import { MigrationInterface, QueryRunner } from "typeorm";

export class JSONtoJSONB1772714696414 implements MigrationInterface {
	name = "JSONtoJSONB1772714696414";

	public async up(queryRunner: QueryRunner): Promise<void> {
		// 1. Add a temporary column
		await queryRunner.query(
			`ALTER TABLE "iam"."users" ADD "metadata_tmp" json`,
		);
		// 2. Copy data to the temporary column
		await queryRunner.query(
			`UPDATE "iam"."users" SET "metadata_tmp" = "metadata"`,
		);
		// 3. Drop the original column
		await queryRunner.query(`ALTER TABLE "iam"."users" DROP COLUMN "metadata"`);
		// 4. Add the new column with jsonb type
		await queryRunner.query(`ALTER TABLE "iam"."users" ADD "metadata" jsonb`);
		// 5. Copy data back from the temporary column
		await queryRunner.query(
			`UPDATE "iam"."users" SET "metadata" = "metadata_tmp"`,
		);
		// 6. Drop the temporary column
		await queryRunner.query(
			`ALTER TABLE "iam"."users" DROP COLUMN "metadata_tmp"`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		// 1. Add a temporary column
		await queryRunner.query(
			`ALTER TABLE "iam"."users" ADD "metadata_tmp" jsonb`,
		);
		// 2. Copy data to the temporary column
		await queryRunner.query(
			`UPDATE "iam"."users" SET "metadata_tmp" = "metadata"`,
		);
		// 3. Drop the original column
		await queryRunner.query(`ALTER TABLE "iam"."users" DROP COLUMN "metadata"`);
		// 4. Add the new column with json type
		await queryRunner.query(`ALTER TABLE "iam"."users" ADD "metadata" json`);
		// 5. Copy data back from the temporary column
		await queryRunner.query(
			`UPDATE "iam"."users" SET "metadata" = "metadata_tmp"`,
		);
		// 6. Drop the temporary column
		await queryRunner.query(
			`ALTER TABLE "iam"."users" DROP COLUMN "metadata_tmp"`,
		);
	}
}
