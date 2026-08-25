import { MigrationInterface, QueryRunner } from "typeorm";

export class DefaultUnit1775668572073 implements MigrationInterface {
	name = "DefaultUnit1775668572073";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" DROP CONSTRAINT "UQ_ee46f44eda7967e969bd17fee78"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" DROP CONSTRAINT "UQ_ab76039b87191fa44ba9f5e5fa3"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" ADD CONSTRAINT "UQ_ee46f44eda7967e969bd17fee78" UNIQUE ("key", "unit_id")`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" DROP CONSTRAINT "UQ_ee46f44eda7967e969bd17fee78"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" ADD CONSTRAINT "UQ_ab76039b87191fa44ba9f5e5fa3" UNIQUE ("key")`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."positions" ADD CONSTRAINT "UQ_ee46f44eda7967e969bd17fee78" UNIQUE ("key", "unit_id")`,
		);
	}
}
