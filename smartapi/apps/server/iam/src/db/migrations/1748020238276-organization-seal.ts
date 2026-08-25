import { MigrationInterface, QueryRunner } from "typeorm";

export class OrganizationSeal1748020238276 implements MigrationInterface {
	name = "OrganizationSeal1748020238276";

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_seals" RENAME COLUMN "seal" TO "fileInfo"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_seals" DROP COLUMN "fileInfo"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_seals" ADD "fileInfo" jsonb NOT NULL`,
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_seals" DROP COLUMN "fileInfo"`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_seals" ADD "fileInfo" text NOT NULL`,
		);
		await queryRunner.query(
			`ALTER TABLE "iam"."organization_seals" RENAME COLUMN "fileInfo" TO "seal"`,
		);
	}
}
